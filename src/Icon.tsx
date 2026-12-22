const PATHS = {
  tick: "M4 10.5l4 4 8-9",
  cross: "M5 5l10 10M15 5L5 15",
  arrow: "M4 10h12M11 5l5 5-5 5",
  copy: "M7 7V3h10v10h-4M3 7h10v10H3z",
  print: "M6 7V3h8v4M6 14H3V7h14v7h-3M6 11h8v6H6z",
} as const;

export function Icon({ name }: { name: keyof typeof PATHS }) {
  return (
    <svg className="icon" viewBox="0 0 20 20" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
