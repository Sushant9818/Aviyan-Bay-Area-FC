import { MatchCard } from "@/components/MatchCard";
import { listMatches } from "@/lib/tournament";
import { publicEvent } from "@/lib/public-event";
import { CATEGORY_OPTIONS, isCategoryValue, type CategoryValue } from "@/lib/rules";
import { EmptyState } from "@/components/EmptyState";

export const dynamic = "force-dynamic";

export default async function FixturesPage({ searchParams }: { searchParams: Promise<{ category?: string; event?: string }> }) {
  const { category, event: slug } = await searchParams;
  const event = await publicEvent(slug);
  const active: CategoryValue = category && isCategoryValue(category) ? category : "OPEN";
  const matches = await listMatches(event.id, { category: active });
  const eventQ = slug ? `&event=${encodeURIComponent(slug)}` : "";

  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="text-4xl font-extrabold text-ink md:text-5xl">Fixtures</h1>
      <p className="mt-3 text-muted">{event.name}</p>
      <div className="mt-6 flex gap-2">
        {CATEGORY_OPTIONS.map((c) => (
          <a
            key={c.value}
            href={`/fixtures?category=${c.value}${eventQ}`}
            aria-current={c.value === active ? "page" : undefined}
            className={`rounded px-4 py-2 font-semibold ${c.value === active ? "bg-signal text-white" : "border border-rule hover:border-ink"}`}
          >
            {c.label}
          </a>
        ))}
      </div>

      {matches.length === 0 ? (
        <EmptyState title="No fixtures yet" text="Fixtures appear here after the draw." href="/register" cta="Register a team" />
      ) : (
        <div className="mt-8 grid gap-4">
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
