import type { ReactNode } from "react";

export function Header({ demo, children }: { demo: boolean; children?: ReactNode }) {
  return (
    <header className="topbar">
      <p className="brand">
        Career AI <span>by Koalabots</span>
      </p>
      {demo && <p className="mode">Demonstration with a made up CV</p>}
      <div className="actions">{children}</div>
    </header>
  );
}
