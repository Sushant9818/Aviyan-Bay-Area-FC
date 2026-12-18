import { CATEGORY_LABEL } from "@/lib/rules";
import { scoreOf, type MatchRow } from "@/lib/tournament";
import { formatKickoff } from "@/lib/time";

export function goalLabel(g: MatchRow["goals"][number]) {
  const suffix = g.type === "PENALTY" ? " (pen)" : g.type === "OWN_GOAL" ? " (og)" : "";
  return `${g.player?.fullName ?? "Unknown"} ${g.minute}'${suffix}`;
}

// One fixture or result as a card. Winner is bold; status shows as a pill.
export function MatchCard({ m, showCategory = true }: { m: MatchRow; showCategory?: boolean }) {
  const s = scoreOf(m);
  const finished = m.status === "FINISHED";
  const live = m.status === "LIVE";
  const winnerId = !finished ? null : s.home > s.away ? m.homeTeamId : s.away > s.home ? m.awayTeamId : null;

  const pill = finished
    ? winnerId ? "Full time" : "Full time · Draw"
    : live
      ? "Live now"
      : m.scheduledAt ? formatKickoff(m.scheduledAt) : "Time TBD";

  return (
    <article className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-rule transition-shadow hover:shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className={`rounded-full px-3 py-1 font-semibold ${live ? "bg-red-600 text-white" : finished ? "bg-ink/10 text-ink" : "bg-signal/15 text-signal"}`}>
          {pill}
        </span>
        <span className="text-muted">
          {showCategory && `${CATEGORY_LABEL[m.group.category.name]} · `}Group {m.group.name}
          {m.pitch ? ` · ${m.pitch}` : ""}
        </span>
      </div>
      <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <span className={`text-right text-lg ${winnerId === m.homeTeamId ? "font-extrabold text-ink" : "font-semibold text-ink/80"}`}>{m.homeTeam.name}</span>
        <span className="score rounded-xl bg-paper px-4 py-1 text-center text-3xl font-extrabold text-ink">
          {finished || live ? `${s.home}–${s.away}` : "vs"}
        </span>
        <span className={`text-lg ${winnerId === m.awayTeamId ? "font-extrabold text-ink" : "font-semibold text-ink/80"}`}>{m.awayTeam.name}</span>
      </div>
      {m.goals.length > 0 && (
        <p className="mt-4 border-t border-rule pt-3 text-center text-sm text-muted">{m.goals.map(goalLabel).join("  ·  ")}</p>
      )}
    </article>
  );
}
