import { CATEGORY_LABEL } from "@/lib/rules";
import { scoreOf, type MatchRow } from "@/lib/tournament";
import { formatKickoff } from "@/lib/time";

export function goalLabel(g: MatchRow["goals"][number]) {
  const suffix = g.type === "PENALTY" ? " (pen)" : g.type === "OWN_GOAL" ? " (og)" : "";
  return `${g.player?.fullName ?? "Unknown"} ${g.minute}'${suffix}`;
}

// One fixture or result. Winner is bold; finished draws say so.
export function MatchCard({ m, showCategory = true }: { m: MatchRow; showCategory?: boolean }) {
  const s = scoreOf(m);
  const finished = m.status === "FINISHED";
  const live = m.status === "LIVE";
  const winnerId = !finished ? null : s.home > s.away ? m.homeTeamId : s.away > s.home ? m.awayTeamId : null;

  const detail = finished
    ? winnerId
      ? `Full time · Winner: ${winnerId === m.homeTeamId ? m.homeTeam.name : m.awayTeam.name}`
      : "Full time · Draw"
    : live
      ? "Live"
      : `${m.scheduledAt ? formatKickoff(m.scheduledAt) : "Time TBD"}${m.pitch ? ` · ${m.pitch}` : ""}`;

  return (
    <article className="py-5">
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
        <span className={`text-right text-xl ${winnerId === m.homeTeamId ? "font-800" : "font-semibold"}`}>{m.homeTeam.name}</span>
        <span className="score text-center text-4xl font-800">{finished || live ? `${s.home}–${s.away}` : "v"}</span>
        <span className={`text-xl ${winnerId === m.awayTeamId ? "font-800" : "font-semibold"}`}>{m.awayTeam.name}</span>
      </div>
      <p className="mt-2 text-center text-sm text-muted">
        {showCategory && `${CATEGORY_LABEL[m.group.category.name]} · `}Group {m.group.name} · {detail}
      </p>
      {m.goals.length > 0 && (
        <p className="mt-2 text-center text-sm">{m.goals.map(goalLabel).join("  ·  ")}</p>
      )}
    </article>
  );
}
