import { useEffect, useRef, useState } from "react";
import type { Check, ReviewResponse } from "../shared/review.ts";
import { Coaching } from "./Coaching.tsx";
import { CvPaper } from "./CvPaper.tsx";
import { EvidenceMeter } from "./EvidenceMeter.tsx";
import { Header } from "./Header.tsx";
import { Icon } from "./Icon.tsx";
import { MiningReport } from "./MiningReport.tsx";
import { Premium } from "./Premium.tsx";

export type View = Check["part"] | "cv";

/** Passed down so any claim can light up its words in the CV. */
export interface Trace {
  active: string | null;
  show: (check: Check) => void;
}

const canPrint = window.self === window.top;

interface Props {
  result: ReviewResponse;
  startAt: View;
  onRestart: () => void;
}

export function Result({ result, startAt, onRestart }: Props) {
  const { review, cv, mode, targetRole } = result;
  const [view, setView] = useState<View>(startAt);
  const [active, setActive] = useState<string | null>(null);
  const goTo = useRef<string | null>(null);
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => title.current?.focus({ preventScroll: true }), []);

  // After changing tab, bring the chosen claim into view.
  useEffect(() => {
    if (!goTo.current) return;
    document.getElementById(goTo.current)?.scrollIntoView({ block: "center", behavior: "smooth" });
    goTo.current = null;
  }, [view, active]);

  /** From a claim to its words. On a phone the CV has its own tab, so open it. */
  function showInCv(check: Check) {
    setActive(check.id);
    if (window.matchMedia("(max-width: 900px)").matches) setView("cv");
  }

  /** From the meter or the CV to the claim. */
  function showClaim(check: Check) {
    goTo.current = check.id;
    setActive(check.id);
    setView(check.part);
  }

  const trace: Trace = { active, show: showInCv };
  const tab = (name: View, label: string) => (
    <button role="tab" id={`tab-${name}`} aria-selected={view === name} aria-controls={name} onClick={() => setView(name)}>
      {label}
    </button>
  );

  return (
    <>
      <div className="summary">
        <Header demo={mode === "demo"}>
          {canPrint && (
            <button className="text" onClick={() => window.print()}>
              <Icon name="print" /> Print or save as PDF
            </button>
          )}
          <button className="text" onClick={onRestart}>
            Start again
          </button>
        </Header>
        <div className="band">
          <div>
            <p className="role">
              {mode === "demo" ? "Alex's results" : "Your results"} for the job of {targetRole}
            </p>
            <h1 ref={title} tabIndex={-1}>
              {review.summary}
            </h1>
          </div>
          <EvidenceMeter checks={review.checks} demo={mode === "demo"} onSelect={showClaim} />
        </div>
      </div>

      <main className="band workspace" data-view={view}>
        <div className="source" id="cv">
          <h2>Your CV</h2>
          <p className="small">The highlighted words are the proof behind the suggestions. Select one to see where it is used.</p>
          <CvPaper cv={cv} checks={review.checks} active={active} onSelect={showClaim} />
        </div>
        <div className="advice">
          <div role="tablist" aria-label="Your results">
            {tab("coaching", "What to fix")}
            {tab("premium", "Ready to use drafts")}
            {tab("mining", "WA mining report")}
            {tab("cv", "Your CV")}
          </div>
          <Coaching review={review} trace={trace} />
          <Premium premium={review.premium} trace={trace} />
          <MiningReport skills={review.premium.earningSkills} />
        </div>
      </main>
    </>
  );
}
