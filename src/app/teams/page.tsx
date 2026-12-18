import Link from "next/link";
import { listTeams } from "@/lib/tournament";
import { publicEvent } from "@/lib/public-event";
import { CATEGORY_OPTIONS } from "@/lib/rules";

export const dynamic = "force-dynamic";

export default async function TeamsPage({ searchParams }: { searchParams: Promise<{ event?: string }> }) {
  const { event: slug } = await searchParams;
  const event = await publicEvent(slug);
  const teams = await listTeams(event.id, { approvedOnly: true });
  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="text-4xl font-extrabold text-ink md:text-5xl">Teams</h1>
      <p className="mt-3 text-muted">{event.name}. Approved teams, by category.</p>
      {CATEGORY_OPTIONS.map((c) => {
        const list = teams.filter((t) => t.category.name === c.value);
        return (
          <div key={c.value} className="mt-12">
            <h2 className="mb-4 text-2xl font-bold text-ink">{c.label} <span className="text-signal">({list.length})</span></h2>
            {list.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-rule bg-white p-6 text-muted">No approved teams yet. Teams appear here once the club approves them.</p>
            ) : (
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((t) => (
                  <li key={t.id} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-rule transition-shadow hover:shadow-md">
                    <Link href={`/teams/${t.id}`} className="flex items-center gap-4 p-5">
                      {t.logoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={t.logoUrl} alt="" className="h-14 w-14 shrink-0 rounded-full bg-white object-contain ring-1 ring-rule" />
                      ) : (
                        <span className="h-14 w-14 shrink-0 rounded-full bg-rule" />
                      )}
                      <span>
                        <span className="text-2xl font-semibold">{t.name}</span>
                        <span className="mt-1 block text-sm text-muted">
                          {t.players.length} players · Group {t.group?.name ?? "TBD"}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </section>
  );
}
