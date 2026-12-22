import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, describe, expect, it, vi } from "vitest";
import { type Advisor, createGeminiAdvisor, demoAdvisor, type GenerateContent } from "../server/advisor.ts";
import { type AppOptions, createApp, handleErrors } from "../server/app.ts";
import { DEMO_REVIEW, SAMPLE } from "../shared/demo.ts";
import type { ReviewResponse } from "../shared/review.ts";

const FAKE_KEY = "fake-key-for-tests";
let server: Server | undefined;

async function start(advisor: Advisor, options: Partial<AppOptions> = {}): Promise<string> {
  const app = createApp({ advisor, ...options });
  app.use(handleErrors);
  await new Promise<void>((resolve) => {
    server = app.listen(0, "127.0.0.1", () => resolve());
  });
  return `http://127.0.0.1:${(server!.address() as AddressInfo).port}`;
}

function form(fields: Record<string, string>, file?: { name: string; content: string | Uint8Array<ArrayBuffer> }): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  if (file) data.set("cvFile", new Blob([file.content]), file.name);
  return data;
}

const post = (url: string, body: FormData) => fetch(`${url}/api/review`, { method: "POST", body });
const live = (generate: GenerateContent) => createGeminiAdvisor(FAKE_KEY, "test-model", generate);
const goodAnswer: GenerateContent = async () => ({ text: JSON.stringify(DEMO_REVIEW) });

afterEach(() => {
  server?.close();
  server = undefined;
  vi.restoreAllMocks();
});

describe("demo mode", () => {
  it("reviews only the sample, even when someone sends their own CV", async () => {
    const url = await start(demoAdvisor);
    const response = await post(url, form({ targetRole: "Chef", cvText: "My real CV" }));
    const body = (await response.json()) as ReviewResponse;
    expect(body.mode).toBe("demo");
    expect(body.cv).toBe(SAMPLE.cv);
    expect(body.review.checks.filter((c) => !c.passed)).toHaveLength(2);
    expect(body.review.premium.coverLetter?.text).toContain("Alex Example");
  });
});

describe("live mode", () => {
  it("sends the CV, role and job ad to the model and returns a checked review", async () => {
    const generate = vi.fn(goodAnswer);
    const url = await start(live(generate));
    const response = await post(url, form({ targetRole: SAMPLE.targetRole, cvText: SAMPLE.cv, jobAd: SAMPLE.jobAd }));
    expect(response.status).toBe(200);
    expect(((await response.json()) as ReviewResponse).review.checks).toHaveLength(14);
    const sent = JSON.parse(generate.mock.calls[0]![0].contents);
    expect(sent).toEqual({ targetRole: SAMPLE.targetRole, cv: SAMPLE.cv, jobAd: SAMPLE.jobAd });
  });

  it("reads an uploaded text file", async () => {
    const generate = vi.fn(goodAnswer);
    const url = await start(live(generate));
    const response = await post(url, form({ targetRole: "Planner" }, { name: "cv.txt", content: SAMPLE.cv }));
    expect(response.status).toBe(200);
    expect(generate.mock.calls[0]![0].contents).toContain("42 haul trucks");
  });

  it.each([
    ["a missing role", form({ targetRole: "", cvText: SAMPLE.cv }), 400],
    ["a very short CV", form({ targetRole: "Planner", cvText: "Hi" }), 400],
    ["a CV that is too long", form({ targetRole: "Planner", cvText: "a ".repeat(15_000) }), 413],
    ["an unsupported file", form({ targetRole: "Planner" }, { name: "cv.exe", content: "x" }), 415],
    ["a broken PDF", form({ targetRole: "Planner" }, { name: "cv.pdf", content: "not a pdf" }), 422],
    ["a file over 2 MB", form({ targetRole: "Planner" }, { name: "cv.txt", content: "a".repeat(2_200_000) }), 413],
  ])("refuses %s without calling the model", async (_name, body, status) => {
    const generate = vi.fn(goodAnswer);
    const url = await start(live(generate));
    expect((await post(url, body)).status).toBe(status);
    expect(generate).not.toHaveBeenCalled();
  });

  it.each([
    ["the wrong shape", async () => ({ text: '{"summary":"only this"}' })],
    ["no text", async () => ({})],
    ["an error", async () => Promise.reject(new Error(`bad key ${FAKE_KEY} for ${SAMPLE.cv}`))],
  ])("hides the details when the model returns %s", async (_name, generate) => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const url = await start(live(generate as GenerateContent));
    const response = await post(url, form({ targetRole: "Planner", cvText: SAMPLE.cv }));
    const seen = (await response.text()) + JSON.stringify(log.mock.calls);
    expect(response.status).toBe(502);
    expect(seen).not.toContain(FAKE_KEY);
    expect(seen).not.toContain("haul trucks");
  });
});

describe("safety", () => {
  it("never sends the key to the browser", async () => {
    const url = await start(live(goodAnswer));
    for (const path of ["/api/info", "/api/config", "/api/send-email", "/"]) {
      expect(await (await fetch(url + path)).text()).not.toContain(FAKE_KEY);
    }
    expect((await fetch(`${url}/api/config`)).status).toBe(404);
  });

  it("limits how many reviews one address can request", async () => {
    const url = await start(demoAdvisor, { reviewsPerQuarterHour: 2 });
    const statuses = [];
    for (let i = 0; i < 3; i++) statuses.push((await post(url, form({}))).status);
    expect(statuses).toEqual([200, 200, 429]);
  });

  it("sets browser security headers", async () => {
    const headers = (await fetch(`${await start(demoAdvisor)}/api/info`)).headers;
    expect(headers.get("content-security-policy")).toContain("default-src 'self'");
    expect(headers.get("x-powered-by")).toBeNull();
  });
});
