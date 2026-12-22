import type { ReactNode } from "react";
import { SKILLS } from "../shared/market.ts";
import type { AppInfo } from "../shared/review.ts";
import { ALL_SKILLS, averagePay, thousands } from "./Charts.tsx";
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

const FREE = ["What to lead with", "What the job asks for, line by line", "Your next steps"];
const PREMIUM = [
  "Your WA mining pay and jobs report",
  "Your CV summary, rewritten",
  "Your LinkedIn About section",
  "Clearer wording for your CV",
  "A cover letter for this job",
  "Types of employer to try",
  "Preparing for your pay discussion",
  "Your learning plan",
];

/** A picture of the main idea: advice pinned to the words that prove it. */
function HeroPicture() {
  return (
    <div className="picture" role="img" aria-label="A CV with one claim found in the text and one claim not found">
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
            <strong>You already compare plan with actual</strong> Found in your CV
          </span>
        </p>
        <p>Did the monthly parts report by hand from three different systems.</p>
        <p>Trained four new planners in the work order system.</p>
        <p className="note bad">
          <Icon name="cross" />
          <span>
            <strong>You cut downtime by 30 per cent</strong> Not in your CV
          </span>
        </p>
        <p className="heading">Education</p>
        <p>Certificate IV in Engineering, Example TAFE</p>
      </div>
    </div>
  );
}

/** A first look at the WA mining report, using the same figures as the report itself. */
function EarningsPreview({ children }: { children: ReactNode }) {
  const most = averagePay(ALL_SKILLS[0]!);
  return (
    <section className="band earnings">
      <div>
        <h2>See how your skills pay off in WA mining</h2>
        <p>
          The report finds up to three skills in your CV that WA mining needs. It shows how mine sites use them, average
          Perth pay and where the jobs are growing. Every market figure links to its source.
        </p>
        {children}
      </div>
      <div>
        <h3>Average advertised pay in Perth, all industries</h3>
        <ul>
          {ALL_SKILLS.map((id) => (
            <li key={id}>
              <span>
                {SKILLS[id].name} <small>{SKILLS[id].role}</small>
              </span>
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
              Add your CV and the job you want. You get coaching on what to lead with, what to fix and how to word it.
              Quotes and numbers are checked against your own CV, to help you avoid claims you cannot back up.
            </p>
            {demo && (
              <>
                <button className="primary" disabled={busy} onClick={() => onSubmit(new FormData())}>
                  See Alex's coaching <Icon name="arrow" />
                </button>
                <p className="small">
                  This is a demonstration. Alex is made up and the advice is prewritten, so no AI model is called. The
                  evidence check is real, and two false claims are planted for it to catch.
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

      <EarningsPreview>
        {demo && (
          <button className="primary" disabled={busy} onClick={() => onSubmit(new FormData(), "mining")}>
            Open Alex's mining report <Icon name="arrow" />
          </button>
        )}
      </EarningsPreview>

      {demo && (
        <section className="band inputs">
          <h2>What Alex put in</h2>
          <div>
            <h3>The CV</h3>
            <CvPaper cv={info.sample.cv} />
          </div>
          <div>
            <h3>The job ad for {info.sample.targetRole}</h3>
            <CvPaper cv={info.sample.jobAd} />
          </div>
        </section>
      )}

      <section className="band outputs">
        <h2>What you get back</h2>
        <div>
          <h3>Free coaching</h3>
          <ul>
            {FREE.map((item) => (
              <li key={item}>
                <Icon name="tick" /> {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="premium">
          <h3>
            Premium blueprint <span className="tag">Open in this version</span>
          </h3>
          <ul>
            {PREMIUM.map((item) => (
              <li key={item}>
                <Icon name="tick" /> {item}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
