import { useEffect, useState } from "react";
import type { AppInfo, ReviewResponse } from "../shared/review.ts";
import { getInfo, getReview } from "./api.ts";
import { Result } from "./Result.tsx";
import { Start } from "./Start.tsx";

export function App() {
  const [info, setInfo] = useState<AppInfo | null>(null);
  const [result, setResult] = useState<ReviewResponse | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getInfo().then(setInfo, (e: Error) => setError(e.message));
  }, []);

  function show(next: ReviewResponse | null) {
    setResult(next);
    window.scrollTo(0, 0);
  }

  async function submit(form: FormData) {
    setBusy(true);
    setError("");
    try {
      show(await getReview(form));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {result ? (
        <Result result={result} onRestart={() => show(null)} />
      ) : (
        <Start info={info} busy={busy} error={error} onSubmit={submit} />
      )}
      <footer>
        <p className="band">
          Career AI is a <a href="https://koalabots.com.au">Koalabots</a> project. It has no database and does not save
          CVs. AI advice can be wrong, so check it before you use it.
        </p>
      </footer>
    </>
  );
}
