import { type FormEvent, useState } from "react";
import { type AppInfo, LIMITS } from "../shared/review.ts";

interface Props {
  info: AppInfo;
  busy: boolean;
  onSubmit: (form: FormData) => void;
}

export function CvForm({ info, busy, onSubmit }: Props) {
  const demo = info.mode === "demo";
  const [fileName, setFileName] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (!fileName) form.delete("cvFile");
    onSubmit(form);
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <label htmlFor="targetRole">The job you want</label>
      <input
        id="targetRole"
        name="targetRole"
        required
        maxLength={LIMITS.targetRoleCharacters}
        readOnly={demo}
        defaultValue={demo ? info.sample.targetRole : ""}
      />

      <div className="columns">
        <div>
          <label htmlFor="cvText">Your CV</label>
          <textarea
            id="cvText"
            name="cvText"
            rows={12}
            maxLength={LIMITS.cvCharacters}
            readOnly={demo}
            required={!demo && !fileName}
            defaultValue={demo ? info.sample.cv : ""}
          />
        </div>
        <div>
          <label htmlFor="jobAd">The job ad (optional)</label>
          <textarea
            id="jobAd"
            name="jobAd"
            rows={12}
            maxLength={LIMITS.jobAdCharacters}
            readOnly={demo}
            defaultValue={demo ? info.sample.jobAd : ""}
          />
        </div>
      </div>

      {!demo && (
        <>
          <label htmlFor="cvFile">Or upload a PDF, DOCX or TXT file (under 2 MB)</label>
          <input
            id="cvFile"
            name="cvFile"
            type="file"
            accept=".pdf,.docx,.txt"
            onChange={(event) => setFileName(event.target.files?.[0]?.name ?? "")}
          />
          <p className="hint">Your CV is sent to Google's Gemini model for this review.</p>
        </>
      )}

      <button type="submit" disabled={busy}>
        {busy ? "Reading your CV..." : demo ? "Coach me on this sample CV" : "Coach me on my CV"}
      </button>
    </form>
  );
}
