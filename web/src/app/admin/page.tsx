import Link from "next/link";
import { TeamStatus } from "@prisma/client";
import { ActionForm, SubmitButton, ghostBtn, dangerBtn } from "@/components/ActionForm";
import { CATEGORY_OPTIONS, CATEGORY_LABEL } from "@/lib/rules";
import { activeEvent } from "@/lib/active-event";
import { categoryHasDraw, getDrawLog, listMatches, listTeams } from "@/lib/tournament";
import { formatKickoff } from "@/lib/time";
import { approveTeam, rejectTeam } from "./actions";
import { DrawForm } from "./DrawForm";

export const dynamic = "force-dynamic";

export default async function AdminOverview() {
  const event = await activeEvent();
  const [teams, matches, log] = await Promise.all([
    listTeams(event.id),
    listMatches(event.id),
    getDrawLog(event.id),
  ]);
  const pending = teams.filter((t) => t.status === TeamStatus.PENDING);
  const drawn = Object.fromEntries(
    await Promise.all(CATEGORY_OPTIONS.map(async (c) => [c.value, await categoryHasDraw(event.id, c.value)])),
  );
  const finished = matches.filter((m) => m.status === "FINISHED").length;

  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="text-6xl font-800">{event.name}</h1>
      <p className="mt-3 text-muted">
        {teams.length} teams · {teams.filter((t) => t.status === "APPROVED").length} approved · {matches.length} matches · {finished} finished
      </p>

      <h2 className="mt-12 text-4xl font-800">Pending approval</h2>
      {pending.length === 0 ? (
        <p className="mt-4 text-muted">No teams waiting. <Link href="/admin/teams" className="text-signal underline">All teams</Link></p>
      ) : (
        <ul className="mt-4 divide-y divide-rule border-y border-rule">
          {pending.map((t) => (
            <li key={t.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <span>
                <Link href={`/admin/teams/${t.id}`} className="font-semibold underline underline-offset-4">{t.name}</Link>
                <span className="text-muted"> · {CATEGORY_LABEL[t.category.name]} · {t.captainName} · {t.players.length} players</span>
              </span>
              <div className="flex gap-2">
                <ActionForm action={approveTeam}>
                  <input type="hidden" name="teamId" value={t.id} />
                  <SubmitButton className={ghostBtn}>Approve</SubmitButton>
                </ActionForm>
                <ActionForm action={rejectTeam}>
                  <input type="hidden" name="teamId" value={t.id} />
                  <SubmitButton className={dangerBtn}>Reject</SubmitButton>
                </ActionForm>
              </div>
            </li>
          ))}
        </ul>
      )}

      <h2 className="mt-12 text-4xl font-800">Draw</h2>
      <p className="mt-3 max-w-xl text-muted">
        Groups of about 4 from approved teams, plus round-robin fixtures. Re-draw is blocked once a result is recorded.
      </p>
      <div className="mt-6 grid gap-6">
        {CATEGORY_OPTIONS.map((c) => {
          const approved = teams.filter((t) => t.category.name === c.value && t.status === "APPROVED");
          const isDrawn = drawn[c.value];
          const groups = new Set(approved.map((t) => t.group?.name).filter(Boolean)).size;
          return (
            <div key={c.value} className="rounded border border-rule bg-white p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-3xl font-800">{c.label}</h3>
                <p className="text-sm text-muted">
                  {approved.length} approved · {isDrawn ? `${groups} groups drawn` : "not drawn"}
                </p>
              </div>
              {approved.length < 2 ? (
                <p className="mt-3 text-muted">Need at least 2 approved teams.</p>
              ) : (
                <div className="mt-4">
                  <DrawForm tournamentId={event.id} category={c.value} drawn={isDrawn} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      <h2 className="mt-12 text-4xl font-800">Draw history</h2>
      {log.length === 0 ? (
        <p className="mt-4 text-muted">No draws yet.</p>
      ) : (
        <ul className="mt-4 divide-y divide-rule border-y border-rule text-sm">
          {log.map((l) => {
            const data = l.after as { category: string; seed: number } | null;
            return (
              <li key={l.id} className="py-2">
                {CATEGORY_LABEL[data?.category ?? ""] ?? "Category"} · seed {data?.seed} · {formatKickoff(l.createdAt)}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
