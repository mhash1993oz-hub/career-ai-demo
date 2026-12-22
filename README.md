# Career AI: improve your CV before you apply

An AI (Artificial Intelligence) coach for job seekers. It reads your CV (Curriculum Vitae) beside the job ad and suggests what to change: what to put first, what to reword and what to learn. A separate check then looks for proof of each quote and number in your CV, and flags anything it cannot find.

AI models are good at rewriting a CV. They are also good at quietly inventing a promotion, a percentage or a skill. The check is there to help you avoid claims you cannot back up.

It is made for the person applying. It does not score, rank or select candidates for employers.

**[Open the demonstration](https://koalabots.com.au/career-ai/)**

This is a demonstration project. It is here to show the work, and it is not offered as a public service.

![Start page showing one suggestion with proof in the CV and one with none](docs/screenshots/start.png)

## What it does

![Results page with the check, the CV and the suggestions side by side](docs/screenshots/coaching.png)

1. Takes your CV (pasted text, PDF, DOCX or TXT), the job you want and an optional job ad.
2. Asks Google's Gemini model for its suggestions.
3. Rejects any answer that is not in the exact shape it asked for.
4. Looks up every quote and number from the answer in your CV, and flags anything it cannot find.
5. Shows your CV beside the suggestions. Select one to see the exact words that back it up.

You get three results:

| Result | What is in it |
| --- | --- |
| **What to fix** (free) | Your strongest points, what the job asks for line by line, and your next steps |
| **Ready to use drafts** (premium) | A CV summary, clearer CV wording, a cover letter, a LinkedIn About section, types of employer to try, pay discussion tips and a learning plan |
| **WA (Western Australia) mining report** (premium) | Your best paid skills, how mine sites use them and where jobs are growing |

The premium results are open in this version so visitors can see all of them, and the project contains no payment code.

![Ready to use drafts with one invented number flagged](docs/screenshots/premium.png)

## The WA mining report

![WA mining report with three skills, average pay and how mining uses each one](docs/screenshots/mining.png)

The report finds up to three skills in your CV that WA mining needs. For each one it shows the proof in your CV, average advertised pay in Perth, how mining uses it and your next move. Charts compare published pay ranges, weekly mining pay since 2021, positions on WA mine sites and which minerals are adding jobs.

The AI picks the skills and suggests the next move. It never writes a market figure. Those are kept in one file, `shared/market.ts`, and each one names the page it came from. They were read on 22 December 2026 and do not update by themselves.

![Pay ranges and job trends, each with its source](docs/screenshots/trends.png)

Sources include the Australian Bureau of Statistics, the WA Department of Mines, Petroleum and Exploration, Indeed, SEEK, Robert Half, PayScale and a Perth recruiter's guide. Where salary sources disagree, the report shows each range instead of picking one.

The graphs use pure black words and lines on pure white, with blue kept for the value that matters most. Each title states the finding, and the lines are named where they end, so there is no legend to match up.

## Try it in demo mode

You need [Node.js](https://nodejs.org) 22.18 or later. No key or account is needed.

```
npm ci
npm start
```

Open http://127.0.0.1:3000 and press the button.

Demo mode uses a made up CV and a prewritten answer, so it makes no AI call and costs nothing. The evidence check runs for real. Two false claims are planted in the suggestions on purpose, and the check catches both.

To put the demo on a website, run `npm run build:static` and upload the `dist-static` folder to any web host. It needs no server and no key.

## Use it with a real model

Copy `.env.example` to `.env`, add your own Gemini API (Application Programming Interface) key, then run `npm start` again. Google may charge for use. On its free tier, Google also uses the content you send to improve its products, so use a paid key for real CVs. See [Gemini pricing](https://aistudio.google.com/docs/pricing).

## How it works

```mermaid
flowchart LR
    A[Browser form] -->|CV, role, job ad| B[Server: check size and type]
    B --> C[Read text from the file]
    C --> D[Gemini model]
    D -->|JSON answer| E[Check the shape]
    E --> F[Check quotes and numbers against the CV]
    F -->|Review with flags| G[Report in the browser]
```

| Part | File | Job |
| --- | --- | --- |
| Answer shape | `shared/review.ts` | One definition used by the model request, the server and the page |
| Evidence check | `shared/check.ts` | Plain code with no AI, so the same input always gives the same result |
| AI call | `server/advisor.ts` | Instructions, time limit and error handling |
| File reading | `server/readCv.ts` | Turns PDF, DOCX and TXT into text |
| Web server | `server/app.ts` | Input limits, request limits and safe error messages |
| Market figures | `shared/market.ts` | Pay and job figures for WA mining, each with its source |
| Made up sample | `shared/demo.ts` | The CV, job ad and prewritten answer used in demo mode |
| Page | `src/` | Start page, the three results and the graphs, built with React |

## Safety choices

1. The key stays on the server. The browser never receives it.
2. The app has no database, and CVs are never written to disk or to the logs.
3. File size, text length and requests per address are limited.
4. The CV is treated as data. The model is told to ignore instructions inside it, and it has no tools it could misuse.
5. Error messages never include the key or the CV.

## Known limits

1. The check proves that a quote is in the CV. It cannot prove that the CV is true.
2. It compares digits, so a number written as a word, such as "five", is not checked.
3. Advice and opinions, such as reasons, suggestions and employer types, are not verified.
4. A quote the model has slightly reworded is flagged even when the meaning is right. This is deliberate.
5. Scanned PDFs have no text to read, so those CVs must be pasted in.
6. To sell the premium part, the server must hold it back until the payment provider confirms payment. Hiding it in the browser is not enough.
7. The market figures are a snapshot. Salary sites use small samples, and the weekly mining figure covers all of Australia because the source does not give one for WA alone.
8. There is no login. Add one, and a spending limit on the key, before hosting live mode for the public.

## Tests

```
npm test
npm run typecheck
```

The tests cover the evidence check, the order of the market figures, bad files, bad model answers, request limits and key leaks. They use a stand in for Gemini, so they need no key.

## About

Built by Haroon at [Koalabots](https://koalabots.com.au), a data and AI business in Perth, Western Australia. All sample people, employers and job ads are made up. The code is shared for viewing, and no licence to reuse it is given.
