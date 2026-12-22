import type { Check } from "../shared/review.ts";
import { Icon } from "./Icon.tsx";
import type { Trace } from "./Result.tsx";

/** The verdict on one claim, with a link to the words that prove it. */
export function Evidence({ check, trace }: { check: Check; trace: Trace }) {
  return (
    <p className={check.passed ? "evidence good" : "evidence bad"}>
      <Icon name={check.passed ? "tick" : "cross"} />
      <span>{check.note}</span>
      {check.span && (
        <button className="text" onClick={() => trace.show(check)}>
          Show me where
        </button>
      )}
    </p>
  );
}
