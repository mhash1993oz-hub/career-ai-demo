import { useEffect, useRef } from "react";
import type { Check } from "../shared/review.ts";

interface Props {
  cv: string;
  checks?: Check[];
  active?: string | null;
  onSelect?: (check: Check) => void;
}

const isHeading = (line: string) => /^[A-Z][A-Z &/]{2,38}$/.test(line.trim());

/** Shows the CV as a page and highlights the exact words that support each claim. */
export function CvPaper({ cv, checks = [], active = null, onSelect }: Props) {
  const paper = useRef<HTMLDivElement>(null);
  const found = checks.filter((check) => check.span !== null);

  useEffect(() => {
    const page = paper.current;
    const mark = page?.querySelector<HTMLElement>("mark.active");
    if (page && mark) page.scrollTo({ top: mark.offsetTop - page.clientHeight / 3, behavior: "smooth" });
  }, [active]);

  function renderLine(line: string, start: number) {
    const end = start + line.length;
    const inLine = found.filter((check) => check.span!.start < end && check.span!.end > start);
    const edges = inLine.flatMap(({ span }) => [Math.max(span!.start, start), Math.min(span!.end, end)]);
    const cuts = [...new Set([start, ...edges, end])].sort((a, b) => a - b);

    return cuts.slice(0, -1).map((from, i) => {
      const to = cuts[i + 1]!;
      const words = cv.slice(from, to);
      const owners = inLine.filter(({ span }) => span!.start <= from && span!.end >= to);
      if (owners.length === 0) return words;
      const isActive = owners.some((check) => check.id === active);
      return (
        <mark key={from} className={isActive ? "active" : undefined} onClick={() => onSelect?.(owners[0]!)}>
          {words}
        </mark>
      );
    });
  }

  let position = 0;
  const lines = cv.split("\n").map((line, i) => {
    const start = position;
    position += line.length + 1;
    if (!line.trim()) return <div key={start} className="gap" />;
    const kind = i === 0 ? "name" : isHeading(line) ? "heading" : undefined;
    return (
      <p key={start} className={kind}>
        {renderLine(line, start)}
      </p>
    );
  });

  return (
    <div className="paper" ref={paper} tabIndex={0} role="region" aria-label="Your CV">
      {lines}
    </div>
  );
}
