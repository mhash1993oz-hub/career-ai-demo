import express, { type ErrorRequestHandler, type Express } from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import multer, { MulterError } from "multer";
import { z } from "zod";
import { checkReview } from "../shared/check.ts";
import { SAMPLE } from "../shared/demo.ts";
import { type AppInfo, LIMITS, type ReviewResponse } from "../shared/review.ts";
import type { Advisor } from "./advisor.ts";
import { UserError } from "./errors.ts";
import { readCv } from "./readCv.ts";

// Browsers send form text with Windows line endings, which would waste characters.
const text = z.string().transform((value) => value.replace(/\r\n/g, "\n").trim());

const FormSchema = z.object({
  targetRole: text.pipe(z.string().min(2, "Please enter a target role.").max(LIMITS.targetRoleCharacters)),
  jobAd: text.pipe(z.string().max(LIMITS.jobAdCharacters, "The job ad is too long.")).default(""),
  cvText: text.default(""),
});

export interface AppOptions {
  advisor: Advisor;
  trustProxy?: number;
  reviewsPerQuarterHour?: number;
  strictBrowserRules?: boolean;
}

export function createApp(options: AppOptions): Express {
  const { advisor, trustProxy = 0, reviewsPerQuarterHour = 10, strictBrowserRules = true } = options;
  const app = express();
  app.set("trust proxy", trustProxy);
  app.use(helmet({ contentSecurityPolicy: strictBrowserRules ? undefined : false }));

  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: LIMITS.fileBytes, files: 1, fields: 5, fieldSize: 100_000 },
  });
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: reviewsPerQuarterHour,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many reviews from this address. Please wait 15 minutes." },
  });

  app.get("/api/info", (_req, res) => {
    res.json({ mode: advisor.mode, sample: SAMPLE } satisfies AppInfo);
  });

  app.post("/api/review", limiter, upload.single("cvFile"), async (req, res) => {
    // Demo mode always reviews the sample, so a prewritten answer is never shown against a real CV.
    if (advisor.mode === "demo") {
      const review = checkReview(await advisor.review(SAMPLE), SAMPLE.cv, SAMPLE.jobAd);
      res.json({ mode: "demo", targetRole: SAMPLE.targetRole, cv: SAMPLE.cv, review } satisfies ReviewResponse);
      return;
    }

    const form = FormSchema.safeParse(req.body ?? {});
    if (!form.success) throw new UserError(400, form.error.issues[0]?.message ?? "Please check the form.");
    const { targetRole, jobAd, cvText } = form.data;

    const cv = req.file ? await readCv(req.file.originalname, req.file.buffer) : cvText;
    if (cv.length < 100) throw new UserError(400, "Please add a CV with at least a few lines of text.");
    if (cv.length > LIMITS.cvCharacters) throw new UserError(413, "The CV is too long. Please shorten it.");

    const review = checkReview(await advisor.review({ cv, targetRole, jobAd }), cv, jobAd);
    res.json({ mode: "live", targetRole, cv, review } satisfies ReviewResponse);
  });

  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "Not found." });
  });

  return app;
}

/** Turns every failure into a short message, and never sends internal details to the browser. */
export const handleErrors: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof UserError) {
    res.status(error.status).json({ error: error.message });
  } else if (error instanceof MulterError) {
    const tooBig = error.code === "LIMIT_FILE_SIZE";
    res.status(tooBig ? 413 : 400).json({ error: tooBig ? "The file must be under 2 MB." : "The upload was not valid." });
  } else {
    console.error(`Unexpected error: ${error instanceof Error ? error.name : "unknown"}`);
    res.status(500).json({ error: "Something went wrong. Please try again." });
  }
};
