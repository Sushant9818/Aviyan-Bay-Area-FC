import { ActionForm, SubmitButton, inputClass, ghostBtn, dangerBtn, accentBtn } from "@/components/ActionForm";
import { CATEGORY_LABEL, GOAL_TYPES, MATCH_STATUSES } from "@/lib/rules";
import { listMatches, listTeams, scoreOf } from "@/lib/tournament";
import { activeEvent } from "@/lib/active-event";
import { toPacificInput, formatKickoff } from "@/lib/time";
import { addGoalAdmin, deleteGoal, saveMatch } from "../actions";
import { goalLabel } from "@/components/MatchCard";

export const dynamic = "force-dynamic";

export default async function AdminMatches() {
  const event = await activeEvent();
  const [matches, teams] = await Promise.all([listMatches(event.id), listTeams(event.id)]);
  // Players of a match's two teams feed the scorer picker.
  if (matches.length === 0) {
    return (
      <section className="mx-auto max-w-6xl px-5 py-12">
        <h1 className="text-6xl font-800">Matches</h1>
        <p className="mt-4 text-muted">No fixtures yet. Run the draw from the Overview page.</p>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="text-6xl font-800">Matches</h1>
      <p className="mt-3 text-muted">Set kick-off, pitch and status. Add goals with the scorer. Score updates from the goals.</p>

      <div className="mt-8 grid gap-6">
        {matches.map((m) => {
          const s = scoreOf(m);
          const squad = teams.filter((t) => t.id === m.homeTeamId || t.id === m.awayTeamId);
          const save = saveMatch.bind(null, m.id);
          const addGoal = addGoalAdmin.bind(null, m.id);
          return (
            <article key={m.id} className="rounded border border-rule bg-white p-5">
              <p className="text-sm text-muted">
                #{m.matchNumber} · {CATEGORY_LABEL[m.group.category.name]} · Group {m.group.name}
              </p>
              <h2 className="mt-1 text-3xl font-800">
                {m.homeTeam.name} <span className="score">{s.home}–{s.away}</span> {m.awayTeam.name}
              </h2>

              <ActionForm action={save} className="mt-4 grid gap-3 sm:grid-cols-[1.4fr_1fr_1fr_auto] sm:items-end">
                <label className="text-sm">
                  <span className="text-muted">Kick-off (Pacific)</span>
                  <input name="scheduledAt" type="datetime-local" defaultValue={toPacificInput(m.scheduledAt)} className={inputClass} />
                </label>
                <label className="text-sm">
                  <span className="text-muted">Pitch</span>
                  <input name="pitch" defaultValue={m.pitch ?? ""} className={inputClass} />
                </label>
                <label className="text-sm">
                  <span className="text-muted">Status</span>
                  <select name="status" defaultValue={m.status} className={inputClass}>
                    {MATCH_STATUSES.map((x) => (
                      <option key={x.value} value={x.value}>{x.label}</option>
                    ))}
                  </select>
                </label>
                <SubmitButton className={ghostBtn}>Save match</SubmitButton>
              </ActionForm>
              <p className="mt-1 text-xs text-muted">{m.scheduledAt ? formatKickoff(m.scheduledAt) : "No kick-off set"}</p>

              <h3 className="mt-6 text-lg font-semibold">Goals</h3>
              {m.goals.length === 0 ? (
                <p className="mt-1 text-sm text-muted">None yet.</p>
              ) : (
                <ul className="mt-2 divide-y divide-rule border-y border-rule text-sm">
                  {m.goals.map((g) => (
                    <li key={g.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                      <span>{goalLabel(g)} <span className="text-muted">· {g.team.name}</span></span>
                      <ActionForm action={deleteGoal} className="flex items-center gap-2">
                        <input type="hidden" name="goalId" value={g.id} />
                        <SubmitButton className={dangerBtn} pendingText="Removing…">Remove</SubmitButton>
                      </ActionForm>
                    </li>
                  ))}
                </ul>
              )}

              <ActionForm action={addGoal} className="mt-4 grid gap-3 sm:grid-cols-[2fr_6rem_8rem_auto] sm:items-end">
                <label className="text-sm">
                  <span className="text-muted">Scorer</span>
                  <select name="playerId" required className={inputClass}>
                    <option value="">Pick a player</option>
                    {squad.map((t) =>
                      t.players.map((p) => (
                        <option key={p.id} value={p.id}>#{p.jerseyNumber} {p.fullName} ({t.name})</option>
                      )),
                    )}
                  </select>
                </label>
                <label className="text-sm">
                  <span className="text-muted">Minute</span>
                  <input name="minute" type="number" min={1} max={130} required className={inputClass} />
                </label>
                <label className="text-sm">
                  <span className="text-muted">Type</span>
                  <select name="type" defaultValue="NORMAL" className={inputClass}>
                    {GOAL_TYPES.map((x) => (
                      <option key={x.value} value={x.value}>{x.label}</option>
                    ))}
                  </select>
                </label>
                <SubmitButton className={accentBtn}>Add goal</SubmitButton>
              </ActionForm>
            </article>
          );
        })}
      </div>
    </section>
  );
}
