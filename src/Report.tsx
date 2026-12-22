import type { ReviewResponse } from "../shared/review.ts";
import { Check } from "./Check.tsx";
import { Premium } from "./Premium.tsx";

const STATUS_LABEL = { shown: "Shown", partly: "Partly shown", missing: "Not yet" } as const;

export function Report({ result }: { result: ReviewResponse }) {
  const { review, mode } = result;
  const { checks } = review;

  return (
    <section className="report">
      <h2>Your CV coaching{mode === "demo" && " (prewritten sample)"}</h2>
      <p>{review.summary}</p>
      <p className={checks.passed === checks.total ? "score ok" : "score bad"}>
        {checks.passed} of {checks.total} evidence checks passed.
        {checks.passed < checks.total && " Leave out the flagged claims unless you can prove them."}
      </p>

      <h3>What to lead with</h3>
      {review.strengths.map((item) => (
        <article key={item.title} className="card">
          <h4>{item.title}</h4>
          <p>{item.why}</p>
          <blockquote>{item.evidence}</blockquote>
          <Check ok={item.evidenceFound} good="Found in your CV" bad="Not found in your CV. Leave it out unless you can prove it." />
        </article>
      ))}

      <h3>What the job asks for</h3>
      <div className="table">
        <table>
          <thead>
            <tr>
              <th>Skill or experience</th>
              <th>In your CV</th>
              <th>Your evidence</th>
              <th>What to do</th>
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
                    "Nothing yet"
                  ) : (
                    <>
                      {item.evidence}
                      <Check ok={item.evidenceFound} good="Found in your CV" bad="Not found in your CV" />
                    </>
                  )}
                </td>
                <td>{item.suggestion}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3>Your next steps</h3>
      <ol>
        {review.nextSteps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>

      <Premium premium={review.premium} />
    </section>
  );
}
