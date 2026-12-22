/** A green tick or a red cross with a short reason. */
export function Check({ ok, good, bad }: { ok: boolean; good: string; bad: string }) {
  return (
    <p className={ok ? "check ok" : "check bad"}>
      <span aria-hidden="true">{ok ? "✓" : "✗"}</span> {ok ? good : bad}
    </p>
  );
}
