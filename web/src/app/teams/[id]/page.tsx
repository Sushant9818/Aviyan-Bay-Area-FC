import { notFound } from "next/navigation";
import { getTeam } from "@/lib/tournament";
import { CATEGORY_LABEL, POSITIONS } from "@/lib/rules";
import { formatPacific } from "@/lib/time";

export const dynamic = "force-dynamic";

export default async function TeamPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const team = await getTeam(id);
  if (!team || team.status !== "APPROVED") notFound();

  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <p className="text-muted">{CATEGORY_LABEL[team.category.name]} · Group {team.group?.name ?? "TBD"}</p>
      <div className="mt-2 flex items-center gap-6">
        {team.logoUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={team.logoUrl} alt={`${team.name} logo`} className="h-24 w-24 shrink-0 rounded-full bg-white object-contain ring-1 ring-rule" />
        )}
        <h1 className="text-6xl font-800">{team.name}</h1>
      </div>
      <p className="mt-3 text-muted">Captain: {team.captainName}</p>

      <h2 className="mt-12 text-4xl font-800">Roster</h2>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[480px] text-left">
          <thead className="border-b-2 border-ink text-sm text-muted">
            <tr>
              <th className="py-2 pr-4 font-medium">No.</th>
              <th className="py-2 pr-4 font-medium">Name</th>
              <th className="py-2 pr-4 font-medium">Position</th>
              <th className="py-2 font-medium">Date of birth</th>
            </tr>
          </thead>
          <tbody>
            {team.players.map((p) => (
              <tr key={p.id} className="border-b border-rule">
                <td className="score py-3 pr-4 text-2xl font-800">{p.jerseyNumber}</td>
                <td className="py-3 pr-4 font-semibold">{p.fullName}</td>
                <td className="py-3 pr-4">{POSITIONS.find((x) => x.value === p.position)?.label ?? p.position}</td>
                <td className="py-3">{formatPacific(p.dateOfBirth, { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
