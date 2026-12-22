import { useEffect, useState } from "react";
import type { AppInfo, ReviewResponse } from "../shared/review.ts";
import { getInfo, getReview } from "./api.ts";
import { Result, type View } from "./Result.tsx";
import { Start } from "./Start.tsx";

export function App() {
  const [info, setInfo] = useState<AppInfo | null>(null);
  const [result, setResult] = useState<ReviewResponse | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [startAt, setStartAt] = useState<View>("coaching");

  useEffect(() => {
    getInfo().then(setInfo, (e: Error) => setError(e.message));
  }, []);

  function show(next: ReviewResponse | null) {
    setResult(next);
    window.scrollTo(0, 0);
  }

  async function submit(form: FormData, view: View = "coaching") {
    setBusy(true);
    setError("");
    try {
      const review = await getReview(form);
      setStartAt(view);
      show(review);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {result ? (
        <Result result={result} startAt={startAt} onRestart={() => show(null)} />
      ) : (
        <Start info={info} busy={busy} error={error} onSubmit={submit} />
      )}
      <footer>
        <p className="band">
          Career AI is a skills demonstration by <a href="https://koalabots.com.au">Koalabots</a>, a data and AI business in
          Perth. It has no database and does not save CVs. AI suggestions can be wrong, so check them before you use them.
        </p>
      </footer>
    </>
  );
}
