import type { ReactNode } from "react";

// Shared page title block: big title, short intro, optional right-side actions.
export function PageHeader({ title, intro, actions }: { title: string; intro?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-6">
      <div>
        <h1 className="text-4xl font-extrabold text-ink md:text-5xl">{title}</h1>
        {intro && <p className="mt-2 max-w-2xl text-lg text-muted">{intro}</p>}
      </div>
      {actions}
    </header>
  );
}
