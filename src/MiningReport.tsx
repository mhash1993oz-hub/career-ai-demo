import { CHECKED_ON, MINE_JOBS, SKILLS, SOURCES, type SourceId, WEEKLY_PAY, WHERE_TO_AIM } from "../shared/market.ts";
import type { CheckedReview } from "../shared/review.ts";
import { ALL_SKILLS, averagePay, byPay, count, dollars, JobsChange, JobsTrend, PayRanges, PayTrend, thousands } from "./Charts.tsx";
import { Icon } from "./Icon.tsx";

const READINESS = {
  ready: { label: "Ready to use now", status: "shown" },
  close: { label: "Nearly ready", status: "partly" },
  learn: { label: "Learn this next", status: "missing" },
} as const;

const now = WEEKLY_PAY.at(-1)!;
const abovePercent = Math.round((now.mining / now.australia - 1) * 100);
const jobsNow = MINE_JOBS.at(-1)!;
const jobsBefore = MINE_JOBS.at(-2)!;

function SourceLink({ id }: { id: SourceId }) {
  const { publisher, url } = SOURCES[id];
  return (
    <a className="cite" href={url} target="_blank" rel="noreferrer">
      {publisher}
    </a>
  );
}

function FiguresTable() {
  return (
    <details className="figures">
      <summary>See every figure as a table</summary>
      <table>
        <caption>Yearly pay in Perth, all industries</caption>
        <thead>
          <tr>
            <th>Role</th>
            <th>Source</th>
            <th>Low</th>
            <th>Average or middle</th>
            <th>High</th>
          </tr>
        </thead>
        <tbody>
          {ALL_SKILLS.flatMap((id) =>
            SKILLS[id].pay.map((range) => (
              <tr key={id + range.source}>
                <td>{SKILLS[id].role}</td>
                <td>{SOURCES[range.source].publisher}</td>
                <td>{dollars(range.low)}</td>
                <td>{range.middle ? dollars(range.middle) : "Not given"}</td>
                <td>{dollars(range.high)}</td>
              </tr>
            )),
          )}
        </tbody>
      </table>
      <table>
        <caption>Average full time week, each May</caption>
        <thead>
          <tr>
            <th>Year</th>
            <th>Mining, Australia</th>
            <th>All jobs, WA</th>
            <th>All jobs, Australia</th>
          </tr>
        </thead>
        <tbody>
          {WEEKLY_PAY.map((row) => (
            <tr key={row.year}>
              <td>{row.year}</td>
              <td>{dollars(row.mining)}</td>
              <td>{dollars(row.wa)}</td>
              <td>{dollars(row.australia)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

/** Matches the person's skills with published WA mining figures. The AI picks the skills and writes the next moves, never the figures. */
export function MiningReport({ skills }: { skills: CheckedReview["premium"]["earningSkills"] }) {
  const ranked = [...skills].sort((a, b) => byPay(a.skill, b.skill));

  return (
    <div role="tabpanel" id="mining" aria-labelledby="tab-mining" className="report">
      <header className="report-top">
        <h2>How your skills pay off in WA mining</h2>
        <p>
          Keep your mining knowledge and add data skills to it. Reporting works best on top of what you already do, because
          Perth adverts offer planners more than data analysts on average. The bigger step up is joining data from separate
          systems.
        </p>
        <dl>
          <div>
            <dt>Top average pay of the three skills</dt>
            <dd>{thousands(averagePay(ALL_SKILLS[0]!))}</dd>
            <dd>{SKILLS[ALL_SKILLS[0]!].name}, as a {SKILLS[ALL_SKILLS[0]!].role.toLowerCase()}</dd>
          </div>
          <div>
            <dt>Mining pay above all jobs</dt>
            <dd>{abovePercent}%</dd>
            <dd>{dollars(now.mining)} for an average full time week, Australia wide</dd>
          </div>
          <div>
            <dt>Positions on WA mine sites</dt>
            <dd>{count(jobsNow.jobs)}</dd>
            <dd>
              A record, up from {count(jobsBefore.jobs)} in {jobsBefore.year}
            </dd>
          </div>
        </dl>
      </header>

      <section>
        <h2>Your best paid skills, highest first</h2>
        {ranked.length === 0 && (
          <p className="none">Your CV does not show the skills this report covers yet. The market figures below still apply.</p>
        )}
        <div className="skills">
          {ranked.map(({ skill, evidence, readiness, nextMove, check }) => {
            const { name, role, uses, pay } = SKILLS[skill];
            return (
              <article key={check.id} id={check.id} className="skill">
                <h3>{name}</h3>
                <p className="pay">
                  <strong>{thousands(averagePay(skill))}</strong> average advertised for a {role.toLowerCase()} in Perth, from{" "}
                  {pay[0].adverts} salaries <SourceLink id={pay[0].source} />
                </p>
                <div>
                  <p className={`status ${READINESS[readiness].status}`}>{READINESS[readiness].label}</p>
                  <blockquote>{evidence}</blockquote>
                  <p className={check.passed ? "evidence good" : "evidence bad"}>
                    <Icon name={check.passed ? "tick" : "cross"} /> {check.note}
                  </p>
                </div>
                <div>
                  <h4>How mining uses it</h4>
                  {uses.map((use) => (
                    <p key={use.source}>
                      {use.text} <SourceLink id={use.source} />
                    </p>
                  ))}
                </div>
                <div className="next">
                  <h4>Your next move</h4>
                  <p>{nextMove}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="card">
        <h2>Joining data pays the most on average</h2>
        <p className="small">
          Published yearly pay ranges in Perth, before tax, all industries. Some samples are small, so treat these as a
          guide.
        </p>
        <PayRanges skills={ALL_SKILLS} />
      </section>

      <div className="pair">
        <section className="card">
          <h2>Mining pays {abovePercent}% more than the average full time job</h2>
          <p className="small">Average full time week each May, before tax and without overtime.</p>
          <PayTrend />
          <p className="small">
            Source: <SourceLink id="abs" />
          </p>
        </section>
        <section className="card">
          <h2>WA mine sites have a record number of jobs</h2>
          <p className="small">Full time positions on site, counted from total hours worked.</p>
          <JobsTrend />
          <p className="small">
            Source: <SourceLink id="mines" /> and earlier yearly digests
          </p>
        </section>
      </div>

      <div className="pair">
        <section className="card">
          <h2>Gold added jobs while nickel and lithium lost them</h2>
          <p className="small">Change in positions on WA mine sites, 2024/25 to 2025/26, rounded by the department.</p>
          <JobsChange />
          <p className="small">
            Source: <SourceLink id="mines" />
          </p>
        </section>
        <section className="aim">
          <h2>Where to aim</h2>
          <ol className="steps">
            {WHERE_TO_AIM.map((item) => (
              <li key={item.title}>
                <h3>{item.title}</h3>
                <p>
                  {item.text} <SourceLink id={item.source} />
                </p>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section className="sources">
        <h2>Where these figures come from</h2>
        <p>
          Every market figure was read from its source page on {CHECKED_ON}. The AI does not write or change them. They are a
          general guide, not a pay offer or a forecast.
        </p>
        <FiguresTable />
        <details className="figures">
          <summary>See all {Object.keys(SOURCES).length} sources</summary>
          <ul>
            {Object.entries(SOURCES).map(([id, item]) => (
              <li key={id}>
                <a href={item.url} target="_blank" rel="noreferrer">
                  {item.publisher}
                </a>
                <strong>{item.title}</strong>
                <span>{item.used}</span>
              </li>
            ))}
          </ul>
        </details>
      </section>
    </div>
  );
}
