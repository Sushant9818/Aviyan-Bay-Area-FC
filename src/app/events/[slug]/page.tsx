import Link from "next/link";
import { notFound } from "next/navigation";
import { MatchCard } from "@/components/MatchCard";
import { getTopScorers, getTournament, listMatches } from "@/lib/tournament";
import { formatDay, formatEventDates, formatPacific } from "@/lib/time";
import { SignUpForm } from "./SignUpForm";

export const dynamic = "force-dynamic";

export default async function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let event;
  try {
    event = await getTournament({ slug });
  } catch {
    notFound();
  }
  if (event.kind === "INFO") return <InfoEvent event={event} />;

  const q = `?event=${encodeURIComponent(slug)}`;
  const [finished, scorers] = await Promise.all([
    listMatches(event.id, { statuses: ["FINISHED"] }),
    getTopScorers(event.id),
  ]);
  const results = [...finished].reverse().slice(0, 10);

  return (
    <>
      <section className="bg-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1fr_minmax(0,22rem)] md:items-start">
          {event.posterUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={event.posterUrl} alt={`${event.name} poster`} className="order-first w-full rounded shadow-lg md:order-last" />
          )}
          <div>
          <h1 className="text-[clamp(3rem,9vw,6rem)] font-800">{event.name}</h1>
          <p className="mt-4 text-xl">{formatEventDates(event.startDate, event.endDate)} · {event.venue}</p>
          <nav aria-label="Event" className="mt-8 flex flex-wrap gap-3 font-semibold">
            <Link href={`/teams${q}`} className="rounded-full border border-rule px-4 py-2 hover:border-signal hover:text-signal">Teams</Link>
            <Link href={`/fixtures${q}`} className="rounded-full border border-rule px-4 py-2 hover:border-signal hover:text-signal">Fixtures</Link>
            <Link href={`/standings${q}`} className="rounded-full border border-rule px-4 py-2 hover:border-signal hover:text-signal">Standings</Link>
            <Link href={`/scorers${q}`} className="rounded-full border border-rule px-4 py-2 hover:border-signal hover:text-signal">Top scorers</Link>
            <Link href={`/tiesheet${q}`} className="rounded-full border border-rule px-4 py-2 hover:border-signal hover:text-signal">Tie-sheet</Link>
            <Link href={`/register${q}`} className="rounded-full bg-signal px-4 py-2 text-white hover:bg-ink">Register team</Link>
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
            <div className="mt-4 grid gap-4">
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

// Phone numbers in details lines become tap-to-call links.
function withPhoneLinks(text: string) {
  return text.split(/(\+\d[\d ()-]{8,}\d)/).map((part, i) =>
    /^\+\d/.test(part) ? (
      <a key={i} href={`tel:${part.replace(/[^\d+]/g, "")}`} className="font-semibold text-signal underline underline-offset-4">
        {part}
      </a>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

// Info-only event: poster, key facts and details. No teams, draw or standings.
function InfoEvent({ event }: { event: { id: string; name: string; venue: string; startDate: Date; endDate: Date; regCloseAt: Date; entryFee: number; posterUrl: string | null; details: string | null } }) {
  const open = new Date() <= event.regCloseAt;
  const lines = (event.details ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
  const dates = formatEventDates(event.startDate, event.endDate);
  return (
    <>
      <section className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1fr_minmax(0,24rem)] md:items-start">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-signal">Event</p>
          <h1 className="mt-2 text-4xl font-extrabold text-ink md:text-5xl">{event.name}</h1>
          <p className="mt-4 text-lg text-muted">{dates} · {event.venue}</p>
          <dl className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-rule">
              <dt className="text-sm text-muted">Entry fee</dt>
              <dd className="score text-3xl font-extrabold text-signal">${event.entryFee}</dd>
            </div>
            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-rule">
              <dt className="text-sm text-muted">Register by</dt>
              <dd className="text-lg font-bold text-ink">{formatDay(event.regCloseAt)}</dd>
            </div>
            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-rule">
              <dt className="text-sm text-muted">Where</dt>
              <dd className="text-base font-bold text-ink">{event.venue}</dd>
            </div>
          </dl>
          {lines.length > 0 && (
            <ul className="mt-8 space-y-3 text-lg text-ink/80">
              {lines.map((l, i) => (
                <li key={i} className="flex gap-3"><span className="text-signal">●</span><span>{withPhoneLinks(l)}</span></li>
              ))}
            </ul>
          )}
          <div id="register" className="mt-12 scroll-mt-24">
            <h2 className="text-3xl font-extrabold text-ink">Register</h2>
            {open ? (
              <div className="mt-4 max-w-xl">
                <SignUpForm tournamentId={event.id} />
              </div>
            ) : (
              <p className="mt-4 text-lg font-semibold text-muted">Registration is closed.</p>
            )}
          </div>
        </div>
        {event.posterUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={event.posterUrl} alt={`${event.name} poster`} className="w-full rounded-2xl shadow-xl ring-1 ring-rule" />
        )}
      </section>
    </>
  );
}
