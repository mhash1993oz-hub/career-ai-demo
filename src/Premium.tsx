import type { CheckedReview, CheckedText } from "../shared/review.ts";
import { Check } from "./Check.tsx";

const newNumberWarning = (numbers: string[]) => `Contains a number that is not in your CV or the job ad: ${numbers.join(", ")}`;

function DraftText({ title, draft }: { title: string; draft: CheckedText }) {
  if (!draft.text) return null;
  return (
    <>
      <h3>{title}</h3>
      <article className="card">
        <p className="draft">{draft.text}</p>
        <Check ok={draft.newNumbers.length === 0} good="No new numbers added" bad={newNumberWarning(draft.newNumbers)} />
      </article>
    </>
  );
}

export function Premium({ premium }: { premium: CheckedReview["premium"] }) {
  return (
    <section className="premium">
      <h2>
        Premium blueprint <span className="badge">Open to view</span>
      </h2>
      <p>
        In a paid product, this section would unlock after payment. It is open here so you can see all of it. No payment
        is taken.
      </p>

      <DraftText title="Your CV summary, rewritten" draft={premium.cvSummary} />
      <DraftText title="Your LinkedIn About section" draft={premium.linkedinAbout} />

      <h3>Clearer wording for your CV</h3>
      {premium.improvedBullets.map((item) => (
        <article key={item.original} className="card">
          <p className="before">Before: {item.original}</p>
          <p>
            <strong>After:</strong> {item.improved}
          </p>
          <Check
            ok={item.originalFound && item.newNumbers.length === 0}
            good="Original line found and no new numbers added"
            bad={item.originalFound ? newNumberWarning(item.newNumbers) : "The original line was not found in your CV"}
          />
        </article>
      ))}

      <DraftText title="Your draft cover letter" draft={premium.coverLetter} />

      <h3>Types of employer to try</h3>
      <ul>
        {premium.employerTypes.map((item) => (
          <li key={item.type}>
            <strong>{item.type}.</strong> {item.why}
          </li>
        ))}
      </ul>

      <h3>Preparing for your pay discussion</h3>
      <ul>
        {premium.payTips.map((tip) => (
          <li key={tip.text}>
            {tip.text}
            {tip.newNumbers.length > 0 && <Check ok={false} good="" bad={newNumberWarning(tip.newNumbers)} />}
          </li>
        ))}
      </ul>

      <h3>Your learning plan</h3>
      <ul>
        {premium.learningPlan.map((item) => (
          <li key={item.skill}>
            <strong>{item.skill}.</strong> {item.how}
          </li>
        ))}
      </ul>
    </section>
  );
}
