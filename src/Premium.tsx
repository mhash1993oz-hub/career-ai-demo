import { useState } from "react";
import type { CheckedReview, CheckedText } from "../shared/review.ts";
import { Evidence } from "./Evidence.tsx";
import { Icon } from "./Icon.tsx";
import type { Trace } from "./Result.tsx";

function CopyButton({ text }: { text: string }) {
  const [label, setLabel] = useState("Copy");
  async function copy() {
    const copied = await navigator.clipboard.writeText(text).then(
      () => true,
      () => false,
    );
    setLabel(copied ? "Copied" : "Select the text to copy it");
    setTimeout(() => setLabel("Copy"), 2500);
  }
  return (
    <button className="text copy" onClick={copy}>
      <Icon name="copy" /> <span role="status">{label}</span>
    </button>
  );
}

/** Marks numbers that are not in the CV or job ad, so they stand out in the text itself. */
function MarkedText({ text, numbers }: { text: string; numbers: string[] }) {
  return text
    .split(/(\d+(?:[.,]\d+)*)/)
    .map((part, i) => (numbers.includes(part.replace(/,/g, "")) ? <del key={i}>{part}</del> : part));
}

function Draft({ title, draft, trace, letter }: { title: string; draft: CheckedText; trace: Trace; letter?: boolean }) {
  return (
    <section id={draft.check.id}>
      <h2>
        {title} <CopyButton text={draft.text} />
      </h2>
      <div className={letter ? "draft letter" : "draft"}>
        <MarkedText text={draft.text} numbers={draft.check.newNumbers} />
      </div>
      <Evidence check={draft.check} trace={trace} />
    </section>
  );
}

export function Premium({ premium, trace }: { premium: CheckedReview["premium"]; trace: Trace }) {
  return (
    <div role="tabpanel" id="premium" aria-labelledby="tab-premium">
      <p className="opened">
        <strong>These drafts are a premium result, open in this version.</strong> In a paid product they would unlock after
        payment. No payment is taken.
      </p>

      <Draft title="Your CV summary, rewritten" draft={premium.cvSummary} trace={trace} />
      <Draft title="Your LinkedIn About section" draft={premium.linkedinAbout} trace={trace} />

      <section>
        <h2>Clearer wording for your CV</h2>
        {premium.improvedBullets.map((item) => (
          <article
            key={item.check.id}
            id={item.check.id}
            className={trace.active === item.check.id ? "wording active" : "wording"}
          >
            <p>
              <span>Now</span> {item.original}
            </p>
            <p>
              <span>Suggested</span> <MarkedText text={item.improved} numbers={item.check.newNumbers} />
            </p>
            <Evidence check={item.check} trace={trace} />
          </article>
        ))}
      </section>

      {premium.coverLetter && <Draft title="Your cover letter" draft={premium.coverLetter} trace={trace} letter />}

      <section>
        <h2>Types of employer to try</h2>
        <ul className="employers">
          {premium.employerTypes.map((item) => (
            <li key={item.type}>
              <h3>{item.type}</h3>
              <p>{item.why}</p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Preparing for your pay discussion</h2>
        <ul className="ticks">
          {premium.payTips.map((tip) => (
            <li key={tip.check.id} id={tip.check.id}>
              <Icon name="tick" />
              <div>
                <MarkedText text={tip.text} numbers={tip.check.newNumbers} />
                {!tip.check.passed && <Evidence check={tip.check} trace={trace} />}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Your learning plan</h2>
        <ol className="steps">
          {premium.learningPlan.map((item) => (
            <li key={item.skill}>
              <h3>{item.skill}</h3>
              <p>{item.how}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
