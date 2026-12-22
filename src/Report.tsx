import type { ReviewResponse } from "../shared/review.ts";
import { Check } from "./Check.tsx";
import { Premium } from "./Premium.tsx";

const STATUS_LABEL = { shown: "Shown", partly: "Partly shown", missing: "Missing" } as const;

export function Report({ result }: { result: ReviewResponse }) {
  const { review, mode } = result;
  const { checks } = review;

  return (
    <section className="report">
      <h2>Review{mode === "demo" && " (prewritten sample)"}</h2>
      <p>{review.summary}</p>
      <p className={checks.passed === checks.total ? "score ok" : "score bad"}>
        {checks.passed} of {checks.total} evidence checks passed.
        {checks.passed < checks.total && " Look at the flagged claims before using them."}
      </p>

      <h3>Strengths</h3>
      {review.strengths.map((item) => (
        <article key={item.title} className="card">
          <h4>{item.title}</h4>
          <p>{item.why}</p>
          <blockquote>{item.evidence}</blockquote>
          <Check ok={item.evidenceFound} good="Found in the CV" bad="Not found in the CV. Do not use this claim." />
        </article>
      ))}

      <h3>Requirements for the role</h3>
      <div className="table">
        <table>
          <thead>
            <tr>
              <th>Requirement</th>
              <th>Status</th>
              <th>Evidence</th>
              <th>Suggestion</th>
            </tr>
          </thead>
          <tbody>
            {review.requirements.map((item) => (
              <tr key={item.requirement}>
                <td>{item.requirement}</td>
                <td>
                  <span className={`status ${item.status}`}>{STATUS_LABEL[item.status]}</span>
                </td>
                <td>
                  {item.status === "missing" ? (
                    "None in the CV"
                  ) : (
                    <>
                      {item.evidence}
                      <Check ok={item.evidenceFound} good="Found in the CV" bad="Not found in the CV" />
                    </>
                  )}
                </td>
                <td>{item.suggestion}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3>Next steps</h3>
      <ol>
        {review.nextSteps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>

      <Premium premium={review.premium} />
    </section>
  );
}
