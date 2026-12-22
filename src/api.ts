import type { AppInfo, ReviewResponse } from "../shared/review.ts";

export const LOST_SERVER = "The server did not answer. Please try again.";

async function readJson<T>(request: Promise<Response>): Promise<T> {
  const response = await request.catch(() => {
    throw new Error(LOST_SERVER);
  });
  const body = await response.json().catch(() => null);
  if (!response.ok || !body) throw new Error(body?.error ?? LOST_SERVER);
  return body as T;
}

/**
 * "npm run build:static" makes a demo with no server, for any web host.
 * It runs the same evidence check on the same made up CV, inside the browser.
 */
const isStatic = import.meta.env.MODE === "static";

export async function getInfo(): Promise<AppInfo> {
  if (isStatic) return { mode: "demo", sample: (await import("../shared/demo.ts")).SAMPLE };
  return readJson(fetch("/api/info"));
}

export async function getReview(form: FormData): Promise<ReviewResponse> {
  if (isStatic) {
    const [{ DEMO_REVIEW, SAMPLE }, { checkReview }] = await Promise.all([
      import("../shared/demo.ts"),
      import("../shared/check.ts"),
    ]);
    const review = checkReview(DEMO_REVIEW, SAMPLE.cv, SAMPLE.jobAd);
    return { mode: "demo", targetRole: SAMPLE.targetRole, cv: SAMPLE.cv, review };
  }
  return readJson(fetch("/api/review", { method: "POST", body: form }));
}
