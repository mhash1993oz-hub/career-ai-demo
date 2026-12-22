import type { CheckedReview, Review } from "../shared/review.ts";

/** Makes two copies of the same words comparable by ignoring case, spacing and quote style. */
export function normalise(text: string): string {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2010-\u2015]/g, "-")
    .replace(/[\u2022\u25CF\u25AA]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const MIN_QUOTE_LENGTH = 8;

/** True when the quote really appears in the CV. Very short quotes prove nothing, so they fail. */
export function quoteFound(quote: string, cv: string): boolean {
  const wanted = normalise(quote).replace(/^["']+|["'.]+$/g, "");
  return wanted.length >= MIN_QUOTE_LENGTH && normalise(cv).includes(wanted);
}

function numbersIn(text: string): string[] {
  return (text.match(/\d+(?:[.,]\d+)*/g) ?? []).map((n) => n.replace(/,/g, ""));
}

/** Numbers in the AI text that appear in none of the sources. */
export function newNumbers(text: string, ...sources: string[]): string[] {
  const known = new Set(sources.flatMap(numbersIn));
  return [...new Set(numbersIn(text))].filter((n) => !known.has(n));
}

/** Compares every checkable claim in the review with the CV and records the result. */
export function checkReview(review: Review, cv: string, jobAd: string): CheckedReview {
  const checkText = (text: string) => ({ text, newNumbers: newNumbers(text, cv, jobAd) });

  const strengths = review.strengths.map((s) => ({ ...s, evidenceFound: quoteFound(s.evidence, cv) }));
  const requirements = review.requirements.map((r) => ({ ...r, evidenceFound: quoteFound(r.evidence, cv) }));
  const premium = {
    ...review.premium,
    cvSummary: checkText(review.premium.cvSummary),
    linkedinAbout: checkText(review.premium.linkedinAbout),
    improvedBullets: review.premium.improvedBullets.map((b) => ({
      ...b,
      originalFound: quoteFound(b.original, cv),
      newNumbers: newNumbers(b.improved, cv),
    })),
    coverLetter: checkText(review.premium.coverLetter),
    payTips: review.premium.payTips.map(checkText),
  };

  const texts = [premium.cvSummary, premium.linkedinAbout, premium.coverLetter, ...premium.payTips];
  const results = [
    ...strengths.map((s) => s.evidenceFound),
    ...requirements.filter((r) => r.status !== "missing").map((r) => r.evidenceFound),
    ...premium.improvedBullets.map((b) => b.originalFound && b.newNumbers.length === 0),
    ...texts.filter((t) => t.text).map((t) => t.newNumbers.length === 0),
  ];

  return {
    summary: review.summary,
    strengths,
    requirements,
    nextSteps: review.nextSteps,
    premium,
    checks: { total: results.length, passed: results.filter(Boolean).length },
  };
}
