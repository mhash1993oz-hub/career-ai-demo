import type { ReactNode } from "react";
import { SKILLS } from "../shared/market.ts";
import type { AppInfo } from "../shared/review.ts";
import { ALL_SKILLS, averagePay, Key, thousands } from "./Charts.tsx";
import { CvForm } from "./CvForm.tsx";
import { CvPaper } from "./CvPaper.tsx";
import { Header } from "./Header.tsx";
import { Icon } from "./Icon.tsx";
import type { View } from "./Result.tsx";

interface Props {
  info: AppInfo | null;
  busy: boolean;
  error: string;
  onSubmit: (form: FormData, view?: View) => void;
}

/** The three results, named the same way as the tabs that show them. */
const RESULTS: { view: View; title: string; price: string; items: string[] }[] = [
  {
    view: "coaching",
    title: "What to fix",
    price: "Free",
    items: ["Your strongest points, to put first", "What the job asks for, line by line", "Your next steps, in order"],
  },
  {
    view: "premium",
    title: "Ready to use drafts",
    price: "Premium",
    items: ["A new CV summary and clearer wording", "A cover letter for this job", "Your LinkedIn About section", "Pay discussion tips and a learning plan"],
  },
  {
    view: "mining",
    title: "WA mining report",
    price: "Premium",
    items: ["Your best paid skills, from Perth adverts", "How WA (Western Australia) mine sites use them", "Where jobs are growing"],
  },
];

/** A picture of the main idea: a suggestion pinned to the words that prove it, and one with no proof. */
function HeroPicture() {
  return (
    <div className="picture" role="img" aria-label="A CV with one suggestion backed by its words and one with no proof">
      <div className="sheet">
        <p className="name">Alex Example</p>
        <p>Maintenance Planner, Perth WA</p>
        <p className="heading">Experience</p>
        <p>Planned weekly work for a fleet of 42 haul trucks.</p>
        <p>
          <mark>Built an Excel report that tracks planned against actual service hours.</mark>
        </p>
        <p className="note good">
          <Icon name="tick" />
          <span>
            Suggestion: <strong>Lead with your Excel report</strong> Proof found in your CV
          </span>
        </p>
        <p>Did the monthly parts report by hand from three different systems.</p>
        <p>Trained four new planners in the work order system.</p>
        <p className="note bad">
          <Icon name="cross" />
          <span>
            Suggestion: <strong>Say you cut downtime by 30 per cent</strong> No proof in your CV, so it is flagged
          </span>
        </p>
      </div>
    </div>
  );
}

const HOW = [
  { title: "You add two things", text: "Your CV and the ad for the job you want." },
  {
    title: "The AI suggests changes",
    text: "It compares the two, then suggests what to put first, what to reword and what to learn. It must quote your CV for each strength.",
  },
  {
    title: "Every quote and number is checked",
    text: "Separate code looks for each one in your CV. If the words are not there, you see a red flag before you use them.",
  },
];

/** A first look at the WA mining report, using the same figures as the report itself. */
function EarningsPreview({ children }: { children: ReactNode }) {
  const most = averagePay(ALL_SKILLS[0]!);
  return (
    <section className="band earnings">
      <div>
        <h2>See how your skills pay off in mining</h2>
        <p>
          The report finds up to three skills in your CV that WA mine sites use. It then shows the
          average pay for each one and where the jobs are growing. Every market figure links to its source.
        </p>
        {children}
      </div>
      <div>
        <h3>Data engineers are offered the most of these three roles</h3>
        <p className="small">Average advertised pay in Perth, all industries, yearly before tax</p>
        <Key items={{ main: "Highest paid", other: "The other two" }} />
        <ul>
          {ALL_SKILLS.map((id) => (
            <li key={id}>
              <span>{SKILLS[id].role}</span>
              <span className="pay-bar" style={{ width: `${(averagePay(id) / most) * 100}%` }} />
              <b>{thousands(averagePay(id))}</b>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Start({ info, busy, error, onSubmit }: Props) {
  const demo = info?.mode === "demo";

  return (
    <>
      <div className="hero">
        <Header demo={demo} />
        <main className="band">
          <div>
            <h1>Improve your CV before you apply</h1>
            <p className="lead">
              An AI (Artificial Intelligence) coach reads your CV (Curriculum Vitae) beside the job ad and suggests what to
              change. A separate check then looks for proof in your CV, and flags any quote or number it cannot find.
            </p>
            {demo && (
              <>
                <button className="primary" disabled={busy} onClick={() => onSubmit(new FormData())}>
                  See Alex's results <Icon name="arrow" />
                </button>
                <p className="small">
                  This is a demonstration. Alex is made up and the suggestions were written in advance, so no AI runs
                  here. The check is real, and we planted two false claims for it to catch.
                </p>
              </>
            )}
            {info?.mode === "live" && (
              <a className="primary" href="#your-cv">
                Add your CV <Icon name="arrow" />
              </a>
            )}
            {error && info?.mode !== "live" && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
          </div>
          <HeroPicture />
        </main>
      </div>

      {info?.mode === "live" && <CvForm busy={busy} error={error} onSubmit={onSubmit} />}

      <section className="band how">
        <h2>How it works</h2>
        <ol>
          {HOW.map(({ title, text }) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="outputs">
        <div className="band">
          <h2>What you get back</h2>
          <ul className="results">
            {RESULTS.map(({ view, title, price, items }) => (
              <li key={view}>
                <h3>
                  {title} <span className="tag">{price}</span>
                </h3>
                <ul>
                  {items.map((item) => (
                    <li key={item}>
                      <Icon name="tick" /> {item}
                    </li>
                  ))}
                </ul>
                {demo && (
                  <button className="text" disabled={busy} onClick={() => onSubmit(new FormData(), view)}>
                    Open Alex's example <Icon name="arrow" />
                  </button>
                )}
              </li>
            ))}
          </ul>
          {demo && <p className="small">The premium parts are open in this demonstration. No payment is taken.</p>}
        </div>
      </section>

      <EarningsPreview>
        {demo && (
          <button className="primary" disabled={busy} onClick={() => onSubmit(new FormData(), "mining")}>
            Open Alex's mining report <Icon name="arrow" />
          </button>
        )}
      </EarningsPreview>

      {demo && (
        <details className="band inputs">
          <summary>See the CV and job ad Alex used</summary>
          <div>
            <h3>The CV</h3>
            <CvPaper cv={info.sample.cv} />
          </div>
          <div>
            <h3>The job ad for {info.sample.targetRole}</h3>
            <CvPaper cv={info.sample.jobAd} />
          </div>
        </details>
      )}
    </>
  );
}
