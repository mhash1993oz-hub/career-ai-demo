import { type DragEvent, type FormEvent, useRef, useState } from "react";
import { LIMITS } from "../shared/review.ts";

interface Props {
  busy: boolean;
  error: string;
  onSubmit: (form: FormData) => void;
}

export function CvForm({ busy, error, onSubmit }: Props) {
  const [fileName, setFileName] = useState("");
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (!fileName) form.delete("cvFile");
    onSubmit(form);
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    setDragging(false);
    if (!fileInput.current || event.dataTransfer.files.length === 0) return;
    fileInput.current.files = event.dataTransfer.files;
    setFileName(event.dataTransfer.files[0]!.name);
  }

  function removeFile() {
    if (fileInput.current) fileInput.current.value = "";
    setFileName("");
  }

  return (
    <form id="your-cv" className="band" onSubmit={handleSubmit}>
      <h2>Your CV and the job</h2>
      <div className="field">
        <label htmlFor="targetRole">The job you want</label>
        <input id="targetRole" name="targetRole" required maxLength={LIMITS.targetRoleCharacters} />
      </div>

      <div className="field">
        <label htmlFor="cvFile">Your CV</label>
        <div
          className={dragging ? "drop over" : "drop"}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <input
            ref={fileInput}
            id="cvFile"
            name="cvFile"
            type="file"
            accept=".pdf,.docx,.txt"
            onChange={(event) => setFileName(event.target.files?.[0]?.name ?? "")}
          />
          {fileName ? (
            <button type="button" className="text" onClick={removeFile}>
              Remove this file and paste text instead
            </button>
          ) : (
            <p>Drop a PDF, DOCX or TXT file here, up to 2 MB</p>
          )}
        </div>
        {!fileName && (
          <>
            <label htmlFor="cvText">Or paste the text</label>
            <textarea id="cvText" name="cvText" rows={9} required maxLength={LIMITS.cvCharacters} />
          </>
        )}
      </div>

      <div className="field">
        <label htmlFor="jobAd">The job ad (optional, but the coaching is better with it)</label>
        <textarea id="jobAd" name="jobAd" rows={fileName ? 6 : 14} maxLength={LIMITS.jobAdCharacters} />
      </div>

      <div className="submit">
        {error && !busy && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="primary" disabled={busy}>
          {busy ? "Writing your coaching" : "Coach me on my CV"}
        </button>
        <p role="status">
          {busy
            ? "The AI model is reading your CV. This can take up to 90 seconds."
            : "Your CV is sent to Google's Gemini model for this review. This app does not save it."}
        </p>
      </div>
    </form>
  );
}
