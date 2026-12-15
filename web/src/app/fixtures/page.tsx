import { MatchCard } from "@/components/MatchCard";
import { listMatches } from "@/lib/tournament";
import { publicEvent } from "@/lib/public-event";
import { CATEGORY_OPTIONS, isCategoryValue, type CategoryValue } from "@/lib/rules";

export const dynamic = "force-dynamic";

export default async function FixturesPage({ searchParams }: { searchParams: Promise<{ category?: string; event?: string }> }) {
  const { category, event: slug } = await searchParams;
  const event = await publicEvent(slug);
  const active: CategoryValue = category && isCategoryValue(category) ? category : "OPEN";
  const matches = await listMatches(event.id, { category: active });
  const eventQ = slug ? `&event=${encodeURIComponent(slug)}` : "";

  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="text-6xl font-800">Fixtures</h1>
      <p className="mt-3 text-muted">{event.name}</p>
      <div className="mt-6 flex gap-2">
        {CATEGORY_OPTIONS.map((c) => (
          <a
            key={c.value}
            href={`/fixtures?category=${c.value}${eventQ}`}
            aria-current={c.value === active ? "page" : undefined}
            className={`rounded px-4 py-2 font-semibold ${c.value === active ? "bg-ink text-paper" : "border border-rule hover:border-ink"}`}
          >
            {c.label}
          </a>
        ))}
      </div>

      {matches.length === 0 ? (
        <p className="mt-10 text-muted">No fixtures yet. They appear after the draw.</p>
      ) : (
        <div className="mt-8 divide-y divide-rule border-y border-rule">
          {matches.map((m) => (
            <MatchCard key={m.id} m={m} showCategory={false} />
          ))}
        </div>
      )}
      {matches.some((m) => m.status === "FINISHED") && (
        <p className="mt-4 text-sm text-muted">Winner in bold. (og) = own goal, (pen) = penalty.</p>
      )}
    </section>
  );
}
