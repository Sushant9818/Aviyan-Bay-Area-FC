import Link from "next/link";
import { ActionForm, SubmitButton, ghostBtn, dangerBtn } from "@/components/ActionForm";
import { CATEGORY_LABEL } from "@/lib/rules";
import { listTeams } from "@/lib/tournament";
import { activeEvent } from "@/lib/active-event";
import { approveTeam, deleteTeam, rejectTeam, setFee } from "../actions";

export const dynamic = "force-dynamic";

export default async function AdminTeams() {
  const event = await activeEvent();
  const teams = await listTeams(event.id);
  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="text-6xl font-800">Teams</h1>
      <p className="mt-3 text-muted">{event.name}: {teams.length} registered. Open a team to edit its details and players.</p>
      <div className="mt-8 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left">
          <thead className="border-b-2 border-ink text-sm text-muted">
            <tr>
              <th className="py-2 pr-3 font-medium">Team</th>
              <th className="py-2 pr-3 font-medium">Category</th>
              <th className="py-2 pr-3 font-medium">Status</th>
              <th className="py-2 pr-3 font-medium">Players</th>
              <th className="py-2 pr-3 font-medium">Fee</th>
              <th className="py-2 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {teams.map((t) => (
              <tr key={t.id} className="border-b border-rule align-middle">
                <td className="py-3 pr-3">
                  <Link href={`/admin/teams/${t.id}`} className="font-semibold underline underline-offset-4">{t.name}</Link>
                  <span className="block text-sm text-muted">{t.captainName} · {t.captainEmail}</span>
                </td>
                <td className="py-3 pr-3">{CATEGORY_LABEL[t.category.name]}</td>
                <td className="py-3 pr-3">{t.status.toLowerCase()}</td>
                <td className="score py-3 pr-3 text-xl font-800">{t.players.length}</td>
                <td className="py-3 pr-3">
                  <ActionForm action={setFee}>
                    <input type="hidden" name="teamId" value={t.id} />
                    <input type="hidden" name="next" value={t.feeStatus === "PAID" ? "UNPAID" : "PAID"} />
                    <span className="mr-2 text-sm">{t.feeStatus === "PAID" ? "Paid" : "Unpaid"}</span>
                    <SubmitButton className={ghostBtn}>{t.feeStatus === "PAID" ? "Mark unpaid" : "Mark paid"}</SubmitButton>
                  </ActionForm>
                </td>
                <td className="py-3">
                  <div className="flex flex-wrap gap-2">
                    {t.status !== "APPROVED" && (
                      <ActionForm action={approveTeam}>
                        <input type="hidden" name="teamId" value={t.id} />
                        <SubmitButton className={ghostBtn}>Approve</SubmitButton>
                      </ActionForm>
                    )}
                    {t.status !== "REJECTED" && (
                      <ActionForm action={rejectTeam}>
                        <input type="hidden" name="teamId" value={t.id} />
                        <SubmitButton className={dangerBtn}>Reject</SubmitButton>
                      </ActionForm>
                    )}
                    <Link href={`/admin/teams/${t.id}`} className={ghostBtn}>Edit</Link>
                  </div>
                  <ActionForm action={deleteTeam} className="mt-2 flex items-center gap-2 text-xs">
                    <input type="hidden" name="teamId" value={t.id} />
                    <label className="flex items-center gap-1">
                      <input type="checkbox" name="confirm" value="yes" className="accent-red-700" /> Confirm
                    </label>
                    <SubmitButton className={dangerBtn} pendingText="Deleting…">Delete</SubmitButton>
                  </ActionForm>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {teams.length === 0 && <p className="mt-6 text-muted">No teams yet.</p>}
    </section>
  );
}
