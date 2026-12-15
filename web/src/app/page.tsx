import Link from "next/link";
import { MatchStatus } from "@prisma/client";
import { MatchCard } from "@/components/MatchCard";
import { listMatches, listTeams, getTopScorers } from "@/lib/tournament";
import { publicEvent } from "@/lib/public-event";
import { formatDay, formatPacific } from "@/lib/time";
import { CATEGORY_OPTIONS } from "@/lib/rules";

export const dynamic = "force-dynamic";

export default async function Home() {
  const event = await publicEvent();
  const [approved, finished, upcoming, scorers] = await Promise.all([
    listTeams(event.id, { approvedOnly: true }),
    listMatches(event.id, { statuses: [MatchStatus.FINISHED] }),
    listMatches(event.id, { statuses: [MatchStatus.SCHEDULED, MatchStatus.LIVE] }),
    getTopScorers(event.id),
  ]);
  const latestResults = [...finished].reverse().slice(0, 6);
  const nextUp = upcoming.slice(0, 4);
  const topFive = scorers.slice(0, 5);

  return (
    <>
      <section className="relative isolate overflow-hidden bg-ink text-paper">
        {/* Team photo behind the hero; dark overlay keeps the text readable */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/team-photo.jpg" alt="" aria-hidden className="absolute inset-0 -z-10 h-full w-full object-cover object-[center_30%] [image-rendering:auto]" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/75 via-ink/20 to-transparent" />
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 md:grid-cols-[1.3fr_1fr] md:py-24">
          <div>
            <h1 className="text-[clamp(3.5rem,11vw,8rem)] font-800 text-paper">{event.name}</h1>
            <p className="mt-6 max-w-md text-xl">
              {formatPacific(event.startDate, { month: "long", day: "numeric" })}
              {" & "}
              {formatPacific(event.endDate, { day: "numeric", year: "numeric" })} at {event.venue}.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/register" className="rounded bg-signal px-5 py-3 font-semibold text-ink hover:bg-paper">
                Register your team
              </Link>
              <Link href="/fixtures" className="rounded border border-paper/40 px-5 py-3 font-semibold hover:border-signal hover:text-signal">
                View fixtures
              </Link>
            </div>
          </div>
          <dl className="grid content-end gap-6 self-end border-l-2 border-signal pl-6">
            <div>
              <dt className="text-sm text-paper/70">Approved teams</dt>
              <dd className="score text-6xl font-800">{approved.length}</dd>
            </div>
            <div>
              <dt className="text-sm text-paper/70">Entry fee per team</dt>
              <dd className="score text-6xl font-800">${event.entryFee}</dd>
            </div>
            <div>
              <dt className="text-sm text-paper/70">Categories</dt>
              <dd className="text-xl font-semibold">{CATEGORY_OPTIONS.map((c) => c.label).join(" · ")}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-12 px-5 py-16 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <div className="flex items-baseline justify-between">
            <h2 className="text-5xl font-800">Results</h2>
            <Link href="/fixtures" className="font-semibold text-signal underline underline-offset-4">All fixtures</Link>
          </div>
          {latestResults.length === 0 ? (
            <p className="mt-6 text-muted">No results yet. The first result appears here once the club records it.</p>
          ) : (
            <div className="mt-4 divide-y divide-rule border-y border-rule">
              {latestResults.map((m) => (
                <MatchCard key={m.id} m={m} />
              ))}
            </div>
          )}
        </div>

        <div className="grid content-start gap-12">
          <div>
            <h2 className="text-4xl font-800">Top scorers</h2>
            {topFive.length === 0 ? (
              <p className="mt-4 text-muted">No goals yet.</p>
            ) : (
              <ol className="mt-4 divide-y divide-rule border-y border-rule">
                {topFive.map((s) => (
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
            <Link href="/scorers" className="mt-4 inline-block font-semibold text-signal underline underline-offset-4">All scorers</Link>
          </div>

          <div>
            <h2 className="text-4xl font-800">Next up</h2>
            {nextUp.length === 0 ? (
              <p className="mt-4 text-muted">No upcoming matches. The draw creates them.</p>
            ) : (
              <ul className="mt-4 divide-y divide-rule border-y border-rule">
                {nextUp.map((m) => (
                  <li key={m.id} className="py-3">
                    <p className="font-semibold">{m.homeTeam.name} v {m.awayTeam.name}</p>
                    <p className="text-sm text-muted">
                      {m.scheduledAt ? formatDay(m.scheduledAt) : "Time TBD"}{m.pitch ? ` · ${m.pitch}` : ""}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      <section className="border-t border-rule">
        <div className="mx-auto max-w-6xl px-5 py-12">
          <h2 className="text-4xl font-800">Key dates</h2>
          <dl className="mt-6 grid gap-6 sm:grid-cols-3">
            <div>
              <dt className="text-muted">Registration closes</dt>
              <dd className="text-2xl font-semibold">{formatDay(event.regCloseAt)}</dd>
            </div>
            <div>
              <dt className="text-muted">Tie-sheet draw</dt>
              <dd className="text-2xl font-semibold">{event.drawDate ? formatDay(event.drawDate) : "To be announced"}</dd>
              {event.drawVenue && <dd className="text-sm text-muted">{event.drawVenue}</dd>}
            </div>
            <div>
              <dt className="text-muted">Tournament</dt>
              <dd className="text-2xl font-semibold">{formatDay(event.startDate)}</dd>
              <dd className="text-sm text-muted">{event.venue}</dd>
            </div>
          </dl>
        </div>
      </section>
    </>
  );
}
