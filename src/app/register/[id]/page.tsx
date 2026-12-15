import Link from "next/link";
import { notFound } from "next/navigation";
import { getTeam, getTournament } from "@/lib/tournament";
import { CATEGORY_LABEL, MAX_ROSTER, MIN_ROSTER, POSITIONS } from "@/lib/rules";
import { ActionForm, SubmitButton, inputClass, primaryBtn } from "@/components/ActionForm";
import { addPlayerPublic, removePlayerPublic, updatePlayerPublic } from "../actions";
import { hasTeamAccess } from "@/lib/team-access";
import { PinForm } from "./PinForm";
import { dangerBtn } from "@/components/ActionForm";

export const dynamic = "force-dynamic";

export default async function AddPlayersPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [team, tournament] = await Promise.all([getTeam(id), getTournament()]);
  if (!team) notFound();
  const closed = new Date() > tournament.regCloseAt;
  const unlocked = await hasTeamAccess(team);
  const canEdit = !closed && unlocked;
  const addPlayer = addPlayerPublic.bind(null, team.id);
  const statusText =
    team.status === "APPROVED" ? "Approved" : team.status === "REJECTED" ? "Not approved" : "Waiting for club approval";

  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <p className="text-muted">{CATEGORY_LABEL[team.category.name]} · {statusText}</p>
      <h1 className="mt-2 text-6xl font-800">{team.name}</h1>
      <p className="mt-3 text-muted">
        {team.players.length} of {MAX_ROSTER} players added. Teams need at least {MIN_ROSTER}.
      </p>

      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <h2 className="text-3xl font-800">Add a player</h2>
          {closed ? (
            <p className="mt-5 font-semibold">Registration is closed, so players can no longer be added.</p>
          ) : !unlocked ? (
            <div className="mt-5">
              <p className="mb-4 text-muted">Enter the team PIN to add or change players.</p>
              <PinForm teamId={team.id} />
            </div>
          ) : (
            <ActionForm action={addPlayer} className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="sm:col-span-2">
                <span className="font-semibold">Full name</span>
                <input name="fullName" required className={inputClass} />
              </label>
              <label>
                <span className="font-semibold">Jersey number</span>
                <input name="jerseyNumber" type="number" min={1} max={99} required className={inputClass} />
              </label>
              <label>
                <span className="font-semibold">Position</span>
                <select name="position" defaultValue="MF" className={inputClass}>
                  {POSITIONS.map((p) => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </label>
              <label className="sm:col-span-2">
                <span className="font-semibold">Date of birth</span>
                <input name="dateOfBirth" type="date" required className={inputClass} />
              </label>
              <SubmitButton className={`${primaryBtn} justify-self-start sm:col-span-2`} pendingText="Adding…">
                Add player
              </SubmitButton>
            </ActionForm>
          )}
        </div>
        <div>
          <h2 className="text-3xl font-800">Roster</h2>
          {team.players.length === 0 ? (
            <p className="mt-5 text-muted">No players yet.</p>
          ) : !canEdit ? (
            <ol className="mt-5 divide-y divide-rule border-y border-rule">
              {team.players.map((p) => (
                <li key={p.id} className="flex items-center gap-4 py-3">
                  <span className="score w-10 text-3xl font-800">{p.jerseyNumber}</span>
                  <span className="font-semibold">{p.fullName}</span>
                  <span className="ml-auto text-sm text-muted">{POSITIONS.find((x) => x.value === p.position)?.label ?? p.position}</span>
                </li>
              ))}
            </ol>
          ) : (
            <div className="mt-5 grid gap-4">
              {team.players.map((p) => {
                const update = updatePlayerPublic.bind(null, team.id, p.id);
                const remove = removePlayerPublic.bind(null, team.id);
                return (
                  <div key={p.id} className="rounded border border-rule bg-white p-4">
                    <ActionForm action={update} className="grid gap-3 sm:grid-cols-[4.5rem_1fr_9rem] sm:items-end">
                      <label className="text-sm">
                        <span className="text-muted">No.</span>
                        <input name="jerseyNumber" type="number" min={1} max={99} defaultValue={p.jerseyNumber} required className={inputClass} />
                      </label>
                      <label className="text-sm">
                        <span className="text-muted">Full name</span>
                        <input name="fullName" defaultValue={p.fullName} required className={inputClass} />
                      </label>
                      <label className="text-sm">
                        <span className="text-muted">Position</span>
                        <select name="position" defaultValue={p.position ?? "MF"} className={inputClass}>
                          {POSITIONS.map((x) => (
                            <option key={x.value} value={x.value}>{x.label}</option>
                          ))}
                        </select>
                      </label>
                      <label className="text-sm sm:col-span-2">
                        <span className="text-muted">Date of birth</span>
                        <input name="dateOfBirth" type="date" defaultValue={p.dateOfBirth.toISOString().slice(0, 10)} required className={inputClass} />
                      </label>
                      <SubmitButton className={primaryBtn} pendingText="Saving…">Save</SubmitButton>
                    </ActionForm>
                    <ActionForm action={remove} className="mt-3 flex items-center gap-3 text-sm">
                      <input type="hidden" name="playerId" value={p.id} />
                      <label className="flex items-center gap-2">
                        <input type="checkbox" name="confirm" value="yes" className="accent-red-700" /> Confirm delete
                      </label>
                      <SubmitButton className={dangerBtn} pendingText="Removing…">Remove player</SubmitButton>
                    </ActionForm>
                  </div>
                );
              })}
            </div>
          )}
          <Link href="/teams" className="mt-8 inline-block font-semibold text-signal underline underline-offset-4">
            Back to teams
          </Link>
        </div>
      </div>
    </section>
  );
}
