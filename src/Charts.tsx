import type { ReactNode } from "react";
import { JOB_CHANGE, MINE_JOBS, SKILL_IDS, SKILLS, SOURCES, type SkillId, WEEKLY_PAY } from "../shared/market.ts";

export const dollars = (n: number) => `$${Math.round(n).toLocaleString("en-AU")}`;
export const thousands = (n: number) => `$${Math.round(n / 1000)}k`;
export const count = (n: number) => n.toLocaleString("en-AU");
export const averagePay = (id: SkillId) => SKILLS[id].pay[0].middle;
export const byPay = (a: SkillId, b: SkillId) => averagePay(b) - averagePay(a);
export const ALL_SKILLS = [...SKILL_IDS].sort(byPay);
const percent = (value: number, low: number, high: number) => `${((value - low) / (high - low)) * 100}%`;

/** Small box shown when someone points at, or tabs to, part of a chart. */
function Tip({ children }: { children: ReactNode }) {
  return <span className="tip">{children}</span>;
}

const PAY_AXIS = { low: 80_000, high: 220_000, ticks: [100_000, 140_000, 180_000, 220_000] };

/** One line for each published pay range, on one shared scale. */
export function PayRanges({ skills }: { skills: SkillId[] }) {
  const at = (value: number) => percent(value, PAY_AXIS.low, PAY_AXIS.high);
  return (
    <div className="ranges">
      {skills.map((id) => (
        <div className="range-group" key={id}>
          <h4>{SKILLS[id].role}</h4>
          {SKILLS[id].pay.map((range, i) => (
            <div className={i === 0 ? "range main" : "range"} key={range.source} tabIndex={0}>
              <span className="range-source">{SOURCES[range.source].publisher}</span>
              <span className="track">
                <span className="span" style={{ left: at(range.low), right: `calc(100% - ${at(range.high)})` }} />
                {range.middle && <span className="dot" style={{ left: at(range.middle) }} />}
                <Tip>
                  <strong>
                    {dollars(range.low)} to {dollars(range.high)}
                  </strong>
                  {range.middle && ` ${i === 0 ? "Average" : "Middle"} ${dollars(range.middle)}`}
                </Tip>
              </span>
              <span className="range-value">{range.middle ? thousands(range.middle) : "Range only"}</span>
            </div>
          ))}
        </div>
      ))}
      <div className="range axis" aria-hidden="true">
        <span />
        <span className="track">
          {PAY_AXIS.ticks.map((tick) => (
            <span key={tick} style={{ left: at(tick) }}>
              {thousands(tick)}
            </span>
          ))}
        </span>
        <span />
      </div>
    </div>
  );
}

const LINES = [
  { key: "mining", label: "Mining, Australia" },
  { key: "wa", label: "All jobs, WA" },
  { key: "australia", label: "All jobs, Australia" },
] as const;
const WEEKLY_AXIS = { low: 1500, high: 3500, ticks: [1500, 2000, 2500, 3000, 3500] };

/** Average weekly pay over time. The lines are stretched to fit, and the labels are normal text on top. */
export function PayTrend() {
  const last = WEEKLY_PAY.length - 1;
  const x = (i: number) => (i / last) * 100;
  const y = (value: number) => 100 - ((value - WEEKLY_AXIS.low) / (WEEKLY_AXIS.high - WEEKLY_AXIS.low)) * 100;
  return (
    <div className="trend">
      <ul className="legend">
        {LINES.map(({ key, label }) => (
          <li key={key} className={key}>
            {label}
          </li>
        ))}
      </ul>
      <div className="plot">
        {WEEKLY_AXIS.ticks.map((tick) => (
          <span className="grid" key={tick} style={{ top: `${y(tick)}%` }}>
            {dollars(tick)}
          </span>
        ))}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {LINES.map(({ key }) => (
            <polyline key={key} className={key} points={WEEKLY_PAY.map((row, i) => `${x(i)},${y(row[key])}`).join(" ")} />
          ))}
        </svg>
        {LINES.map(({ key }) => (
          <span key={key} className={`end ${key}`} style={{ top: `${y(WEEKLY_PAY[last]![key])}%` }}>
            {dollars(WEEKLY_PAY[last]![key])}
          </span>
        ))}
        {WEEKLY_PAY.map((row, i) => (
          <span className="hit" key={row.year} style={{ left: `${x(i)}%` }} tabIndex={0}>
            <Tip>
              <strong>May {row.year}</strong>
              {LINES.map(({ key, label }) => (
                <span key={key}>
                  {label} <b>{dollars(row[key])}</b>
                </span>
              ))}
            </Tip>
            <span className="tick">{row.year}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/** Positions on WA mine sites. Every column carries its value, so there is no separate axis. The tallest fills 90 per cent, leaving room for its label. */
export function JobsTrend() {
  const top = Math.max(...MINE_JOBS.map((row) => row.jobs));
  return (
    <ol className="columns">
      {MINE_JOBS.map((row) => (
        <li key={row.year}>
          <span className="stack">
            <b>{count(row.jobs)}</b>
            <span className="column" style={{ height: `${(row.jobs / top) * 90}%` }} />
          </span>
          {row.year}
        </li>
      ))}
    </ol>
  );
}

/** Leaves room to the right of the longest bar for its label. */
const CHANGE_AXIS = { low: -2_000, high: 9_500 };

/** Growth goes right of the zero line, decline goes left. */
export function JobsChange() {
  const at = (value: number) => percent(value, CHANGE_AXIS.low, CHANGE_AXIS.high);
  return (
    <ul className="changes">
      {JOB_CHANGE.map(({ mineral, jobs, change }) => {
        const [from, to] = change < 0 ? [change, 0] : [0, change];
        return (
          <li key={mineral}>
            <span className="mineral">
              <strong>{mineral}</strong> {count(jobs)} positions now
            </span>
            <span className="swing">
              <span className="zero" style={{ left: at(0) }} />
              <span className={change < 0 ? "bar down" : "bar"} style={{ left: at(from), right: `calc(100% - ${at(to)})` }} />
              <b style={{ left: at(to) }}>
                {change < 0 ? "Down" : "Up"} {count(Math.abs(change))}
              </b>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
