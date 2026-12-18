import { ActionForm, SubmitButton, dangerBtn } from "@/components/ActionForm";
import { activeEvent } from "@/lib/active-event";
import { listRegistrations } from "@/lib/registrations";
import { formatDay } from "@/lib/time";
import { removeRegistrationAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function AdminRegistrations() {
  const event = await activeEvent();
  const rows = await listRegistrations(event.id);
  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="text-4xl font-extrabold text-ink md:text-5xl">Registrations</h1>
      <p className="mt-3 text-muted">
        {event.name}: {rows.length} signed up. Individual sign-ups from the event page.
      </p>
      {rows.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-rule bg-white p-8 text-center text-muted">No sign-ups yet.</p>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-rule">
          <table className="w-full min-w-[760px] text-left">
            <thead className="border-b border-rule text-sm text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">#</th>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Phone</th>
                <th className="px-4 py-3 font-medium">Date of birth</th>
                <th className="px-4 py-3 font-medium">Signed up</th>
                <th className="px-4 py-3 font-medium">Remove</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.id} className="border-b border-rule last:border-0">
                  <td className="score px-4 py-3">{i + 1}</td>
                  <td className="px-4 py-3 font-semibold text-ink">{r.fullName}</td>
                  <td className="px-4 py-3">{r.email}</td>
                  <td className="px-4 py-3">{r.phone}</td>
                  <td className="px-4 py-3">{formatDay(r.dateOfBirth)}</td>
                  <td className="px-4 py-3 text-sm text-muted">{formatDay(r.createdAt)}</td>
                  <td className="px-4 py-3">
                    <ActionForm action={removeRegistrationAction} className="flex items-center gap-2 text-xs">
                      <input type="hidden" name="id" value={r.id} />
                      <label className="flex items-center gap-1">
                        <input type="checkbox" name="confirm" value="yes" className="accent-red-700" /> Confirm
                      </label>
                      <SubmitButton className={dangerBtn} pendingText="…">Remove</SubmitButton>
                    </ActionForm>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
