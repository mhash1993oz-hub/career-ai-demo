import { existsSync } from "node:fs";
import path from "node:path";
import express from "express";
import { createGeminiAdvisor, demoAdvisor } from "./advisor.ts";
import { createApp, handleErrors } from "./app.ts";

if (existsSync(".env")) process.loadEnvFile(".env");

const dev = process.argv.includes("--dev");
const apiKey = process.env.GEMINI_API_KEY?.trim();
const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.8-flash";
const host = process.env.HOST || "127.0.0.1";
const port = Number(process.env.PORT) || 3000;

const advisor = apiKey ? createGeminiAdvisor(apiKey, model) : demoAdvisor;
const app = createApp({
  advisor,
  trustProxy: Number(process.env.TRUST_PROXY) || 0,
  strictBrowserRules: !dev,
});

if (dev) {
  const { createServer } = await import("vite");
  const vite = await createServer({ server: { middlewareMode: true }, appType: "spa" });
  app.use(vite.middlewares);
} else {
  app.use(express.static(path.resolve("dist")));
}
app.use(handleErrors);

app.listen(port, host, () => {
  console.log(`Career AI is running at http://${host}:${port} in ${advisor.mode} mode`);
});
