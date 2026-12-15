import { getStandings } from "@/lib/tournament";
import { publicEvent } from "@/lib/public-event";
import { CATEGORY_LABEL } from "@/lib/rules";

export const dynamic = "force-dynamic";

export default async function StandingsPage({ searchParams }: { searchParams: Promise<{ event?: string }> }) {
  const { event: slug } = await searchParams;
  const event = await publicEvent(slug);
  const tables = await getStandings(event.id);
  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="text-6xl font-800">Standings</h1>
      <p className="mt-3 text-muted">{event.name}. Points, then goal difference, then goals scored.</p>
      {tables.length === 0 && <p className="mt-10 text-muted">Standings appear after the draw.</p>}
      {tables.map((g) => (
        <div key={`${g.category}-${g.group}`} className="mt-12">
          <h2 className="text-4xl font-800">{CATEGORY_LABEL[g.category]} · Group {g.group}</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[520px] text-right">
              <thead className="border-b-2 border-ink text-sm text-muted">
                <tr>
                  <th className="py-2 pr-3 text-left font-medium">Team</th>
                  {["P", "W", "D", "L", "GF", "GA", "GD", "Pts"].map((h) => (
                    <th key={h} className="px-2 py-2 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {g.rows.map((r) => (
                  <tr key={r.teamId} className="border-b border-rule">
                    <td className="py-3 pr-3 text-left font-semibold">{r.name}</td>
                    <td className="score px-2 py-3">{r.P}</td>
                    <td className="score px-2 py-3">{r.W}</td>
                    <td className="score px-2 py-3">{r.D}</td>
                    <td className="score px-2 py-3">{r.L}</td>
                    <td className="score px-2 py-3">{r.GF}</td>
                    <td className="score px-2 py-3">{r.GA}</td>
                    <td className="score px-2 py-3">{r.GD}</td>
                    <td className="score px-2 py-3 text-2xl font-800">{r.Pts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </section>
  );
}
