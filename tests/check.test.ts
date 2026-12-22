import { describe, expect, it } from "vitest";
import { checkReview, findQuote, newNumbers } from "../shared/check.ts";
import { DEMO_REVIEW, SAMPLE } from "../shared/demo.ts";

const CV = "\u2022 Planned weekly work for a fleet of\n  42 haul trucks. Saved $1,200 a month.";

describe("findQuote", () => {
  it("finds a quote despite different spacing, case and quote marks, and points to the original words", () => {
    const span = findQuote('"planned weekly work for a FLEET of 42 haul trucks."', CV);
    expect(CV.slice(span!.start, span!.end)).toBe("Planned weekly work for a fleet of\n  42 haul trucks");
  });
  it("rejects a claim that is not in the CV", () => {
    expect(findQuote("Managed a team of twelve", CV)).toBeNull();
  });
  it("rejects a quote with a changed number", () => {
    expect(findQuote("Planned weekly work for a fleet of 52 haul trucks", CV)).toBeNull();
  });
  it("rejects empty and very short quotes", () => {
    expect(findQuote("", CV)).toBeNull();
    expect(findQuote("work", CV)).toBeNull();
  });
});

describe("newNumbers", () => {
  it("lists only numbers missing from every source", () => {
    expect(newNumbers("Cut cost by 25% across 42 trucks, saving 1200", CV)).toEqual(["25"]);
  });
  it("accepts numbers from the job ad when it is a source", () => {
    expect(newNumbers("Ready for the 38 hour week", CV, "38 hours a week")).toEqual([]);
  });
});

describe("checkReview", () => {
  const checked = checkReview(DEMO_REVIEW, SAMPLE.cv, SAMPLE.jobAd);

  it("catches exactly the two false claims planted in the demo", () => {
    expect(checked.checks).toHaveLength(14);
    expect(checked.checks.filter((c) => !c.passed).map((c) => [c.id, c.newNumbers])).toEqual([
      ["strength-2", []],
      ["wording-1", ["25"]],
    ]);
  });
  it("gives every check its own id", () => {
    expect(new Set(checked.checks.map((c) => c.id)).size).toBe(checked.checks.length);
  });
  it("does not count missing requirements as failed claims", () => {
    expect(checked.requirements.find((r) => r.status === "missing")!.check).toBeNull();
  });
  it("skips the cover letter when there is none", () => {
    const premium = { ...DEMO_REVIEW.premium, coverLetter: "" };
    const result = checkReview({ ...DEMO_REVIEW, premium }, SAMPLE.cv, "");
    expect(result.premium.coverLetter).toBeNull();
    expect(result.checks).toHaveLength(13);
  });
  it("flags a pay figure that nobody supplied", () => {
    const premium = { ...DEMO_REVIEW.premium, payTips: ["Ask for $135,000 a year."] };
    const result = checkReview({ ...DEMO_REVIEW, premium }, SAMPLE.cv, SAMPLE.jobAd);
    expect(result.premium.payTips[0]!.check.newNumbers).toEqual(["135000"]);
  });
});
