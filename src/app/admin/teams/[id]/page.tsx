import { notFound } from "next/navigation";
import { ActionForm, SubmitButton, inputClass, primaryBtn, dangerBtn, ghostBtn } from "@/components/ActionForm";
import { CATEGORY_LABEL, POSITIONS, MAX_ROSTER } from "@/lib/rules";
import { getTeam } from "@/lib/tournament";
import { addPlayerAdmin, deletePlayer, deleteTeam, saveTeam, savePlayer, approveTeam, rejectTeam, setFee } from "../../actions";

export const dynamic = "force-dynamic";

const dobInput = (d: Date) => d.toISOString().slice(0, 10);

export default async function AdminTeamPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const team = await getTeam(id);
  if (!team) notFound();
  const save = saveTeam.bind(null, team.id);
  const addPlayer = addPlayerAdmin.bind(null, team.id);

  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <p className="text-muted">{CATEGORY_LABEL[team.category.name]} · {team.status.toLowerCase()} · Group {team.group?.name ?? "TBD"}</p>
      <h1 className="mt-2 text-6xl font-800">{team.name}</h1>

      <div className="mt-6 flex flex-wrap gap-2">
        {team.status !== "APPROVED" && (
          <ActionForm action={approveTeam}>
            <input type="hidden" name="teamId" value={team.id} />
            <SubmitButton className={ghostBtn}>Approve</SubmitButton>
          </ActionForm>
        )}
        {team.status !== "REJECTED" && (
          <ActionForm action={rejectTeam}>
            <input type="hidden" name="teamId" value={team.id} />
            <SubmitButton className={dangerBtn}>Reject</SubmitButton>
          </ActionForm>
        )}
        <ActionForm action={setFee}>
          <input type="hidden" name="teamId" value={team.id} />
          <input type="hidden" name="next" value={team.feeStatus === "PAID" ? "UNPAID" : "PAID"} />
          <SubmitButton className={ghostBtn}>{team.feeStatus === "PAID" ? "Mark fee unpaid" : "Mark fee paid"}</SubmitButton>
        </ActionForm>
      </div>

      <h2 className="mt-12 text-4xl font-800">Team details</h2>
      <ActionForm action={save} className="mt-5 grid max-w-2xl gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-4 sm:col-span-2">
          {team.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={team.logoUrl} alt="" className="h-20 w-20 rounded-full bg-white object-contain ring-1 ring-rule" />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-rule text-xs text-muted">No logo</div>
          )}
          <label className="flex-1">
            <span className="font-semibold">Team logo</span>
            <input name="logo" type="file" accept="image/png,image/jpeg,image/webp" className={`${inputClass} py-1.5`} />
            <span className="text-xs text-muted">Choose a file only to replace the logo.</span>
          </label>
        </div>
        <label className="sm:col-span-2">
          <span className="font-semibold">Team name</span>
          <input name="name" defaultValue={team.name} required className={inputClass} />
        </label>
        <label>
          <span className="font-semibold">Manager name</span>
          <input name="captainName" defaultValue={team.captainName} required className={inputClass} />
        </label>
        <label>
          <span className="font-semibold">Manager phone</span>
          <input name="captainPhone" defaultValue={team.captainPhone} required className={inputClass} />
        </label>
        <label className="sm:col-span-2">
          <span className="font-semibold">Manager email</span>
          <input name="captainEmail" type="email" defaultValue={team.captainEmail} required className={inputClass} />
        </label>
        <SubmitButton className={`${primaryBtn} justify-self-start sm:col-span-2`}>Save team</SubmitButton>
      </ActionForm>

      <h2 className="mt-12 text-4xl font-800">Players ({team.players.length} of {MAX_ROSTER})</h2>
      <div className="mt-5 grid gap-4">
        {team.players.map((p) => {
          const update = savePlayer.bind(null, p.id);
          return (
            <div key={p.id} className="rounded border border-rule bg-white p-4">
              <ActionForm action={update} className="grid gap-3 sm:grid-cols-[5rem_2fr_1fr_1fr_auto] sm:items-end">
                <label className="text-sm">
                  <span className="text-muted">No.</span>
                  <input name="jerseyNumber" type="number" min={1} max={99} defaultValue={p.jerseyNumber} required className={inputClass} />
                </label>
                <label className="text-sm">
                  <span className="text-muted">Name</span>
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
                <label className="text-sm">
                  <span className="text-muted">Date of birth</span>
                  <input name="dateOfBirth" type="date" defaultValue={dobInput(p.dateOfBirth)} required className={inputClass} />
                </label>
                <SubmitButton className={ghostBtn}>Save</SubmitButton>
              </ActionForm>
              <ActionForm action={deletePlayer} className="mt-3 flex items-center gap-3 text-sm">
                <input type="hidden" name="playerId" value={p.id} />
                <label className="flex items-center gap-2">
                  <input type="checkbox" name="confirm" value="yes" className="accent-red-700" /> Confirm delete
                </label>
                <SubmitButton className={dangerBtn} pendingText="Removing…">Remove player</SubmitButton>
              </ActionForm>
            </div>
          );
        })}
        {team.players.length === 0 && <p className="text-muted">No players yet.</p>}
      </div>

      <h2 className="mt-12 text-3xl font-800">Add a player</h2>
      <ActionForm action={addPlayer} className="mt-4 grid max-w-3xl gap-4 sm:grid-cols-[5rem_2fr_1fr_1fr_auto] sm:items-end">
        <label className="text-sm">
          <span className="text-muted">No.</span>
          <input name="jerseyNumber" type="number" min={1} max={99} required className={inputClass} />
        </label>
        <label className="text-sm">
          <span className="text-muted">Name</span>
          <input name="fullName" required className={inputClass} />
        </label>
        <label className="text-sm">
          <span className="text-muted">Position</span>
          <select name="position" defaultValue="MF" className={inputClass}>
            {POSITIONS.map((x) => (
              <option key={x.value} value={x.value}>{x.label}</option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="text-muted">Date of birth</span>
          <input name="dateOfBirth" type="date" required className={inputClass} />
        </label>
        <SubmitButton className={primaryBtn}>Add</SubmitButton>
      </ActionForm>

      <h2 className="mt-16 text-3xl font-800 text-red-700">Delete team</h2>
      <p className="mt-2 max-w-xl text-muted">Removes the team, its players, its fixtures and every goal in those fixtures. Other teams keep their fixtures.</p>
      <ActionForm action={deleteTeam} className="mt-4 flex flex-wrap items-center gap-3">
        <input type="hidden" name="teamId" value={team.id} />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="confirm" value="yes" className="accent-red-700" /> Confirm delete
        </label>
        <SubmitButton className={dangerBtn} pendingText="Deleting…">Delete team</SubmitButton>
      </ActionForm>
    </section>
  );
}
