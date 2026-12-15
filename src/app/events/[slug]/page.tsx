import Link from "next/link";
import { notFound } from "next/navigation";
import { MatchCard } from "@/components/MatchCard";
import { getTopScorers, getTournament, listMatches } from "@/lib/tournament";
import { formatDay } from "@/lib/time";

export const dynamic = "force-dynamic";

export default async function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let event;
  try {
    event = await getTournament({ slug });
  } catch {
    notFound();
  }
  const q = `?event=${encodeURIComponent(slug)}`;
  const [finished, scorers] = await Promise.all([
    listMatches(event.id, { statuses: ["FINISHED"] }),
    getTopScorers(event.id),
  ]);
  const results = [...finished].reverse().slice(0, 10);

  return (
    <>
      <section className="bg-ink text-paper">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1fr_minmax(0,22rem)] md:items-start">
          {event.posterUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={event.posterUrl} alt={`${event.name} poster`} className="order-first w-full rounded shadow-lg md:order-last" />
          )}
          <div>
          <h1 className="text-[clamp(3rem,9vw,6rem)] font-800">{event.name}</h1>
          <p className="mt-4 text-xl">{formatDay(event.startDate)} · {event.venue}</p>
          <nav aria-label="Event" className="mt-8 flex flex-wrap gap-3 font-semibold">
            <Link href={`/teams${q}`} className="rounded border border-paper/40 px-4 py-2 hover:border-signal hover:text-signal">Teams</Link>
            <Link href={`/fixtures${q}`} className="rounded border border-paper/40 px-4 py-2 hover:border-signal hover:text-signal">Fixtures</Link>
            <Link href={`/standings${q}`} className="rounded border border-paper/40 px-4 py-2 hover:border-signal hover:text-signal">Standings</Link>
            <Link href={`/scorers${q}`} className="rounded border border-paper/40 px-4 py-2 hover:border-signal hover:text-signal">Top scorers</Link>
            <Link href={`/tiesheet${q}`} className="rounded border border-paper/40 px-4 py-2 hover:border-signal hover:text-signal">Tie-sheet</Link>
            <Link href={`/register${q}`} className="rounded bg-signal px-4 py-2 text-ink hover:bg-paper">Register team</Link>
          </nav>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-12 px-5 py-14 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <h2 className="text-4xl font-800">Results</h2>
          {results.length === 0 ? (
            <p className="mt-6 text-muted">No results yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-rule border-y border-rule">
              {results.map((m) => (
                <MatchCard key={m.id} m={m} />
              ))}
            </div>
          )}
        </div>
        <div>
          <h2 className="text-4xl font-800">Top scorers</h2>
          {scorers.length === 0 ? (
            <p className="mt-4 text-muted">No goals yet.</p>
          ) : (
            <ol className="mt-4 divide-y divide-rule border-y border-rule">
              {scorers.slice(0, 10).map((s) => (
                <li key={s.playerId} className="flex items-center justify-between py-3">
                  <span>
                    <span className="font-semibold">{s.name}</span>
                    <span className="text-muted"> · {s.teamName}</span>
                  </span>
                  <span className="score text-3xl font-800">{s.goals}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>
    </>
  );
}
