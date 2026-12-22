import { z } from "zod";
import { SKILL_IDS } from "./market.ts";

export const LIMITS = {
  cvCharacters: 20_000,
  jobAdCharacters: 10_000,
  targetRoleCharacters: 120,
  fileBytes: 2 * 1024 * 1024,
} as const;

/** The exact shape the AI model must return. Anything else is rejected. */
export const ReviewSchema = z.object({
  summary: z.string().describe("Two or three plain sentences to the person: what already works in their CV and what to fix first."),
  strengths: z
    .array(
      z.object({
        title: z.string(),
        why: z.string().describe("Said to the person: why this helps them and how to use it in their CV."),
        evidence: z.string().describe("Words copied exactly from the CV that prove this strength."),
      }),
    )
    .max(5),
  requirements: z
    .array(
      z.object({
        requirement: z.string(),
        status: z.enum(["shown", "partly", "missing"]),
        evidence: z.string().describe("Words copied exactly from the CV, or an empty string if missing."),
        suggestion: z.string(),
      }),
    )
    .max(8),
  nextSteps: z.array(z.string()).max(5),
  premium: z.object({
    earningSkills: z
      .array(
        z.object({
          skill: z.enum(SKILL_IDS).describe("planning: planning maintenance work. reporting: turning records into reports. joining: combining data from separate systems."),
          evidence: z.string().describe("Words copied exactly from the CV that show this skill."),
          readiness: z.enum(["ready", "close", "learn"]).describe("ready: could use it in a new job now. close: needs one project to prove it. learn: needs training first."),
          nextMove: z.string().describe("One or two sentences on what to do next to be paid for this skill. No pay figures."),
        }),
      )
      .max(SKILL_IDS.length)
      .describe("Skills useful in Western Australian mining that the CV really shows, each used once. An empty list if it shows none."),
    cvSummary: z.string().describe("A confident, grounded CV profile of three or four sentences."),
    linkedinAbout: z.string().describe("A LinkedIn About section in the first person."),
    improvedBullets: z
      .array(
        z.object({
          original: z.string().describe("One line copied exactly from the CV."),
          improved: z.string().describe("The same facts, written more clearly. No new facts or numbers."),
        }),
      )
      .max(5),
    coverLetter: z.string().describe("A short cover letter, or an empty string if no job ad was given."),
    employerTypes: z
      .array(z.object({ type: z.string().describe("A type of employer, never a named company."), why: z.string() }))
      .max(4),
    payTips: z.array(z.string()).max(5).describe("How to prepare for a pay discussion. No pay figures."),
    learningPlan: z.array(z.object({ skill: z.string(), how: z.string() })).max(5),
  }),
});

export type Review = z.infer<typeof ReviewSchema>;

/** A position in the CV text, so the page can highlight the exact words. */
export interface Span {
  start: number;
  end: number;
}

/** The result of comparing one claim with the CV. */
export interface Check {
  id: string;
  part: "coaching" | "premium" | "mining";
  label: string;
  passed: boolean;
  note: string;
  span: Span | null;
  newNumbers: string[];
}

export interface CheckedText {
  text: string;
  check: Check;
}

type Premium = Review["premium"];

/** The review after every checkable claim has been compared with the CV. */
export interface CheckedReview {
  summary: string;
  strengths: (Review["strengths"][number] & { check: Check })[];
  requirements: (Review["requirements"][number] & { check: Check | null })[];
  nextSteps: string[];
  premium: {
    earningSkills: (Premium["earningSkills"][number] & { check: Check })[];
    cvSummary: CheckedText;
    linkedinAbout: CheckedText;
    improvedBullets: (Premium["improvedBullets"][number] & { check: Check })[];
    coverLetter: CheckedText | null;
    employerTypes: Premium["employerTypes"];
    payTips: CheckedText[];
    learningPlan: Premium["learningPlan"];
  };
  checks: Check[];
}

export interface ReviewResponse {
  mode: "demo" | "live";
  targetRole: string;
  /** The CV text the checks were made against. It goes back only to the person who sent it. */
  cv: string;
  review: CheckedReview;
}

export interface AppInfo {
  mode: "demo" | "live";
  sample: { cv: string; targetRole: string; jobAd: string };
}
