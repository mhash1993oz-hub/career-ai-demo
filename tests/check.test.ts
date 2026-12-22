import { describe, expect, it } from "vitest";
import { checkReview, newNumbers, quoteFound } from "../server/check.ts";
import { DEMO_REVIEW, SAMPLE } from "../server/demo.ts";

const CV = "Planned weekly work for a fleet of\n42 haul trucks. Saved $1,200 a month.";

describe("quoteFound", () => {
  it("finds a quote despite different spacing, case and quote marks", () => {
    expect(quoteFound('"planned weekly work for a FLEET of 42 haul trucks"', CV)).toBe(true);
  });
  it("rejects a claim that is not in the CV", () => {
    expect(quoteFound("Managed a team of twelve", CV)).toBe(false);
  });
  it("rejects a quote with a changed number", () => {
    expect(quoteFound("Planned weekly work for a fleet of 52 haul trucks", CV)).toBe(false);
  });
  it("rejects empty and very short quotes", () => {
    expect(quoteFound("", CV)).toBe(false);
    expect(quoteFound("work", CV)).toBe(false);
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
    expect(checked.checks).toEqual({ total: 14, passed: 12 });
    expect(checked.strengths.filter((s) => !s.evidenceFound).map((s) => s.title)).toEqual(["You cut equipment downtime"]);
    expect(checked.premium.improvedBullets.flatMap((b) => b.newNumbers)).toEqual(["25"]);
  });
  it("does not count missing requirements as failed claims", () => {
    const before = checkReview(DEMO_REVIEW, SAMPLE.cv, SAMPLE.jobAd).checks;
    const requirements = DEMO_REVIEW.requirements.filter((r) => r.status !== "missing");
    expect(checkReview({ ...DEMO_REVIEW, requirements }, SAMPLE.cv, SAMPLE.jobAd).checks).toEqual(before);
  });
  it("flags a pay figure that nobody supplied", () => {
    const premium = { ...DEMO_REVIEW.premium, payTips: ["Ask for $135,000 a year."] };
    const result = checkReview({ ...DEMO_REVIEW, premium }, SAMPLE.cv, SAMPLE.jobAd);
    expect(result.premium.payTips[0]!.newNumbers).toEqual(["135000"]);
  });
});
