import { describe, expect, it } from "vitest";
import { MINE_JOBS, SKILLS, SOURCES, WEEKLY_PAY } from "../shared/market.ts";

describe("market figures", () => {
  it("keeps every pay range in order: low, middle, high", () => {
    for (const { pay } of Object.values(SKILLS)) {
      for (const { low, middle = low, high } of pay) {
        expect(low).toBeLessThanOrEqual(middle);
        expect(middle).toBeLessThan(high);
      }
    }
  });
  it("compares roles using averages from one publisher", () => {
    expect(new Set(Object.values(SKILLS).map(({ pay }) => SOURCES[pay[0].source].publisher)).size).toBe(1);
  });
  it("links every source to a secure page", () => {
    for (const { url } of Object.values(SOURCES)) expect(new URL(url).protocol).toBe("https:");
  });
  it("lists years in order, with no gaps", () => {
    const years = [WEEKLY_PAY.map((row) => row.year), MINE_JOBS.map((row) => Number(row.year.slice(0, 4)))];
    for (const list of years) expect(list).toEqual(list.map((_, i) => list[0]! + i));
  });
});
