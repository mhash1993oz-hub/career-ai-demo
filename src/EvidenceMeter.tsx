import type { Check } from "../shared/review.ts";
import { Icon } from "./Icon.tsx";

/** One bar for each check. Every bar and every flagged claim leads to the advice it belongs to. */
export function EvidenceMeter({ checks, onSelect }: { checks: Check[]; onSelect: (check: Check) => void }) {
  const flagged = checks.filter((check) => !check.passed);

  return (
    <section className="meter" aria-label="Evidence check">
      <p className="count">
        <strong>{checks.length - flagged.length}</strong> of {checks.length} evidence checks passed
      </p>
      <div className="bars">
        {checks.map((check, i) => (
          <button
            key={check.id}
            className={check.passed ? "passed" : "flagged"}
            style={{ animationDelay: `${i * 60}ms` }}
            title={check.label}
            aria-label={`${check.passed ? "Passed" : "Flagged"}: ${check.label}`}
            onClick={() => onSelect(check)}
          />
        ))}
      </div>
      {flagged.length > 0 && (
        <ul>
          {flagged.map((check) => (
            <li key={check.id}>
              <button className="text" onClick={() => onSelect(check)}>
                <Icon name="cross" />
                <span>
                  <strong>{check.label}</strong> {check.note}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
