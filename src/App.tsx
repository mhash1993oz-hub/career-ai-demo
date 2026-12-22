import { useEffect, useRef, useState } from "react";
import type { AppInfo, ReviewResponse } from "../shared/review.ts";
import { CvForm } from "./CvForm.tsx";
import { Report } from "./Report.tsx";

async function readJson<T>(response: Response): Promise<T> {
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.error ?? "The server did not answer. Please try again.");
  return body as T;
}

export function App() {
  const [info, setInfo] = useState<AppInfo | null>(null);
  const [result, setResult] = useState<ReviewResponse | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/info")
      .then((response) => readJson<AppInfo>(response))
      .then(setInfo)
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(() => {
    if (result) reportRef.current?.scrollIntoView();
  }, [result]);

  async function submit(form: FormData) {
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const response = await fetch("/api/review", { method: "POST", body: form });
      setResult(await readJson<ReviewResponse>(response));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page">
      <header>
        <p className="brand">Career AI</p>
        <h1>Improve your CV before you apply</h1>
        <p className="lead">
          Add your CV and the job you want. You get coaching on what to lead with, what to fix and how to word it. Quotes
          and numbers are checked against your own CV, to help you avoid claims you cannot back up.
        </p>
      </header>

      {info?.mode === "demo" && (
        <p className="notice">
          <strong>Demo mode.</strong> You are seeing it as Alex, a made up job seeker. The CV, job ad and advice are
          prewritten and no AI model is called. The evidence check is real, and it will catch two false claims placed in
          the advice on purpose.
        </p>
      )}

      {info && <CvForm info={info} busy={busy} onSubmit={submit} />}

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <div ref={reportRef} aria-live="polite">
        {result && <Report result={result} />}
      </div>

      <footer>
        <p>
          A <a href="https://koalabots.com.au">Koalabots</a> project. The app has no database and does not save CVs. AI
          advice can be wrong, so check it before you use it.
        </p>
      </footer>
    </div>
  );
}
