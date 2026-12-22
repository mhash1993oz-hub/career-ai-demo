import { SKILLS } from "./market.ts";
import type { Check, CheckedReview, Review, Span } from "./review.ts";

/**
 * Puts text into one standard form (lower case, single spaces, plain quote marks) so that harmless
 * differences are ignored. Also records where each character came from in the original text.
 */
export function normalise(text: string): { text: string; origin: number[] } {
  let result = "";
  const origin: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const plain = text[i]!
      .normalize("NFKC")
      .toLowerCase()
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/[\u2010-\u2015]/g, "-")
      .replace(/[\s\u2022\u25CF\u25AA]+/g, " ");
    for (const character of plain) {
      if (character === " " && (result === "" || result.endsWith(" "))) continue;
      result += character;
      origin.push(i);
    }
  }
  return { text: result, origin };
}

const MIN_QUOTE_LENGTH = 8;

/** Finds the quoted words in the CV. Very short quotes prove nothing, so they are never found. */
export function findQuote(quote: string, cv: string): Span | null {
  const wanted = normalise(quote)
    .text.trim()
    .replace(/^["']+|["'.]+$/g, "");
  if (wanted.length < MIN_QUOTE_LENGTH) return null;
  const source = normalise(cv);
  const at = source.text.indexOf(wanted);
  if (at === -1) return null;
  return { start: source.origin[at]!, end: source.origin[at + wanted.length - 1]! + 1 };
}

const NUMBER = /\d+(?:[.,]\d+)*/g;
const numbersIn = (text: string) => (text.match(NUMBER) ?? []).map((n) => n.replace(/,/g, ""));

/** Numbers in the AI text that appear in none of the sources. */
export function newNumbers(text: string, ...sources: string[]): string[] {
  const known = new Set(sources.flatMap(numbersIn));
  return [...new Set(numbersIn(text))].filter((n) => !known.has(n));
}

/** Compares every checkable claim in the review with the CV and records the result. */
export function checkReview(review: Review, cv: string, jobAd: string): CheckedReview {
  const checks: Check[] = [];
  const record = (check: Check) => {
    checks.push(check);
    return check;
  };

  const checkQuote = (id: string, label: string, quote: string, part: Check["part"] = "coaching") => {
    const span = findQuote(quote, cv);
    const note = span ? "Found in your CV" : "Not in your CV. Leave it out unless you can prove it.";
    return record({ id, part, label, passed: span !== null, note, span, newNumbers: [] });
  };

  const numberNote = (found: string[]) =>
    found.length === 0 ? "No new numbers added" : `Adds a number that is not in your CV or the job ad: ${found.join(", ")}`;

  const checkText = (id: string, label: string, text: string) => {
    const found = newNumbers(text, cv, jobAd);
    const passed = found.length === 0;
    const check = record({ id, part: "premium", label, passed, note: numberNote(found), span: null, newNumbers: found });
    return { text, check };
  };

  const strengths = review.strengths.map((item, i) => ({
    ...item,
    check: checkQuote(`strength-${i}`, item.title, item.evidence),
  }));
  const requirements = review.requirements.map((item, i) => ({
    ...item,
    check: item.status === "missing" ? null : checkQuote(`requirement-${i}`, item.requirement, item.evidence),
  }));

  const { premium } = review;
  const earningSkills = premium.earningSkills.map((item, i) => ({
    ...item,
    check: checkQuote(`earn-${i}`, SKILLS[item.skill].name, item.evidence, "mining"),
  }));
  const cvSummary = checkText("cv-summary", "Your CV summary", premium.cvSummary);
  const linkedinAbout = checkText("linkedin", "Your LinkedIn About section", premium.linkedinAbout);
  const improvedBullets = premium.improvedBullets.map((item, i) => {
    const span = findQuote(item.original, cv);
    const found = newNumbers(item.improved, cv);
    const check = record({
      id: `wording-${i}`,
      part: "premium",
      label: item.improved,
      passed: span !== null && found.length === 0,
      note: span ? numberNote(found) : "The original line is not in your CV",
      span,
      newNumbers: found,
    });
    return { ...item, check };
  });
  const coverLetter = premium.coverLetter ? checkText("letter", "Your cover letter", premium.coverLetter) : null;
  const payTips = premium.payTips.map((tip, i) => checkText(`pay-${i}`, tip, tip));

  return {
    summary: review.summary,
    strengths,
    requirements,
    nextSteps: review.nextSteps,
    premium: { ...premium, earningSkills, cvSummary, linkedinAbout, improvedBullets, coverLetter, payTips },
    checks,
  };
}
