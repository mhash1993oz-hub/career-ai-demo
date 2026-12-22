import type { CheckedReview } from "../shared/review.ts";
import { Evidence } from "./Evidence.tsx";
import type { Trace } from "./Result.tsx";

const STATUS = { shown: "In your CV", partly: "Partly there", missing: "Not yet" } as const;

export function Coaching({ review, trace }: { review: CheckedReview; trace: Trace }) {
  const state = (id: string) => (trace.active === id ? "active" : undefined);

  return (
    <div role="tabpanel" id="coaching" aria-labelledby="tab-coaching">
      <section>
        <h2>Your strongest points, to put first</h2>
        {review.strengths.map((item) => (
          <article key={item.check.id} id={item.check.id} className={`claim ${state(item.check.id) ?? ""}`}>
            <h3>{item.title}</h3>
            <blockquote>{item.evidence}</blockquote>
            <Evidence check={item.check} trace={trace} />
            <p>{item.why}</p>
          </article>
        ))}
      </section>

      <section>
        <h2>What the job asks for</h2>
        <ul className="asks">
          {review.requirements.map((item) => (
            <li key={item.requirement} id={item.check?.id} className={item.check ? state(item.check.id) : undefined}>
              <div>
                <h3>{item.requirement}</h3>
                <p className={`status ${item.status}`}>{STATUS[item.status]}</p>
              </div>
              <div>
                <p>{item.suggestion}</p>
                {item.check && <Evidence check={item.check} trace={trace} />}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Your next steps</h2>
        <ol className="steps">
          {review.nextSteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>
    </div>
  );
}
