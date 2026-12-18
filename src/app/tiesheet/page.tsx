import { listMatches, listTeams } from "@/lib/tournament";
import { publicEvent } from "@/lib/public-event";
import { CATEGORY_OPTIONS, CATEGORY_LABEL } from "@/lib/rules";
import { formatKickoff, formatDay } from "@/lib/time";

export const dynamic = "force-dynamic";

export default async function TieSheetPage({ searchParams }: { searchParams: Promise<{ event?: string }> }) {
  const { event: slug } = await searchParams;
  const event = await publicEvent(slug);
  const [matches, teams] = await Promise.all([listMatches(event.id), listTeams(event.id, { approvedOnly: true })]);

  return (
    <section className="mx-auto max-w-4xl px-5 py-12">
      <h1 className="text-4xl font-extrabold text-ink md:text-5xl">Tie-sheet</h1>
      <article className="mt-8 bg-white p-8 shadow-[0_1px_0_var(--rule)] ring-1 ring-rule">
        <header className="flex items-center justify-between border-b-4 border-ink pb-4">
          <div>
            <p className="font-display text-3xl font-800">{event.name}</p>
            <p className="text-muted">{event.venue}</p>
          </div>
          <span className="font-display text-4xl font-800 text-signal">ABAFC</span>
        </header>

        {CATEGORY_OPTIONS.map((c) => {
          const catMatches = matches.filter((m) => m.group.category.name === c.value);
          const catTeams = teams.filter((t) => t.category.name === c.value);
          const groupNames = [...new Set(catTeams.map((t) => t.group?.name).filter((g): g is string => Boolean(g)))].sort();
          return (
            <section key={c.value} className="mt-8">
              <h2 className="text-3xl font-800">{CATEGORY_LABEL[c.value]}</h2>
              {catMatches.length === 0 ? (
                <p className="mt-2 text-muted">Draw not published yet.</p>
              ) : (
                <>
                  <div className="mt-2 grid gap-1 text-sm text-muted">
                    {groupNames.map((g) => (
                      <p key={g}>
                        Group {g}: {catTeams.filter((t) => t.group?.name === g).map((t) => t.name).join(", ")}
                      </p>
                    ))}
                  </div>
                  <table className="mt-3 w-full text-left">
                    <thead className="border-b border-ink text-sm text-muted">
                      <tr>
                        <th className="py-2 font-medium">#</th>
                        <th className="py-2 font-medium">Group</th>
                        <th className="py-2 font-medium">Home</th>
                        <th className="py-2 font-medium">Away</th>
                        <th className="py-2 font-medium">Kick-off</th>
                      </tr>
                    </thead>
                    <tbody>
                      {catMatches.map((m) => (
                        <tr key={m.id} className="border-b border-rule">
                          <td className="score py-2 font-800">{m.matchNumber}</td>
                          <td className="py-2">{m.group.name}</td>
                          <td className="py-2 font-semibold">{m.homeTeam.name}</td>
                          <td className="py-2 font-semibold">{m.awayTeam.name}</td>
                          <td className="py-2 text-sm">
                            {m.scheduledAt ? formatKickoff(m.scheduledAt) : "TBD"}
                            {m.pitch ? ` · ${m.pitch}` : ""}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              )}
            </section>
          );
        })}
        <footer className="mt-8 border-t border-rule pt-4 text-sm text-muted">
          {event.drawDate ? `Draw: ${formatDay(event.drawDate)}` : "Draw date to be announced"}
          {event.drawVenue ? ` · ${event.drawVenue}` : ""}
        </footer>
      </article>
    </section>
  );
}
