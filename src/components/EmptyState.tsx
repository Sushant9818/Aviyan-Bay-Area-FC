import Link from "next/link";
import type { ReactNode } from "react";

// Shown when a list has no data yet. Says what happens next.
export function EmptyState({ title, text, href, cta }: { title: string; text: ReactNode; href?: string; cta?: string }) {
  return (
    <div className="mt-8 rounded-2xl border border-dashed border-rule bg-white p-10 text-center">
      <p className="text-xl font-bold text-ink">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-muted">{text}</p>
      {href && cta && (
        <Link href={href} className="mt-5 inline-block rounded-full bg-signal px-6 py-2.5 font-semibold text-white hover:bg-ink">
          {cta}
        </Link>
      )}
    </div>
  );
}
