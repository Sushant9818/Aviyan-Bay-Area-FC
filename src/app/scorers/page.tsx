import { getTopScorers } from "@/lib/tournament";
import { publicEvent } from "@/lib/public-event";
import { CATEGORY_OPTIONS, isCategoryValue } from "@/lib/rules";
import { EmptyState } from "@/components/EmptyState";

export const dynamic = "force-dynamic";

export default async function ScorersPage({ searchParams }: { searchParams: Promise<{ category?: string; event?: string }> }) {
  const { category, event: slug } = await searchParams;
  const event = await publicEvent(slug);
  const active = category && isCategoryValue(category) ? category : "all";
  const scorers = await getTopScorers(event.id, active === "all" ? undefined : active);
  const eventQ = slug ? `&event=${encodeURIComponent(slug)}` : "";

  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="text-4xl font-extrabold text-ink md:text-5xl">Top scorers</h1>
      <p className="mt-3 text-muted">{event.name}</p>
      <div className="mt-6 flex flex-wrap gap-2">
        {[{ value: "all", label: "All" }, ...CATEGORY_OPTIONS].map((c) => (
          <a
            key={c.value}
            href={c.value === "all" ? `/scorers${slug ? `?event=${encodeURIComponent(slug)}` : ""}` : `/scorers?category=${c.value}${eventQ}`}
            aria-current={c.value === active ? "page" : undefined}
            className={`rounded px-4 py-2 font-semibold ${c.value === active ? "bg-signal text-white" : "border border-rule hover:border-ink"}`}
          >
            {c.label}
          </a>
        ))}
      </div>
      {scorers.length === 0 ? (
        <EmptyState title="No goals yet" text="Top scorers appear here as results are recorded." />
      ) : (
        <ol className="mt-8 divide-y divide-rule overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-rule">
          {scorers.map((s, i) => (
            <li key={s.playerId} className="grid grid-cols-[3rem_1fr_auto] items-center gap-4 py-4">
              <span className="score text-3xl font-800 text-muted">{i + 1}</span>
              <span>
                <span className="block text-xl font-semibold">{s.name}</span>
                <span className="text-sm text-muted">{s.teamName}</span>
              </span>
              <span className="score text-4xl font-800">{s.goals}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
