import Link from "next/link";
import { ActionForm, SubmitButton, ghostBtn, dangerBtn, primaryBtn, inputClass } from "@/components/ActionForm";
import { listEvents } from "@/lib/tournament";
import { formatDay, formatEventDates } from "@/lib/time";
import { createEventAction, deleteEventAction, setCurrentEventAction } from "../actions";
import { EventFields } from "../EventFields";

export const dynamic = "force-dynamic";

export default async function AdminEvents() {
  const events = await listEvents();
  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="text-6xl font-800">Events</h1>
      <p className="mt-3 max-w-xl text-muted">
        One event is shown on the public site. Each event has its own teams, draw, fixtures and results.
      </p>

      <div className="mt-8 divide-y divide-rule border-y border-rule">
        {events.map((e) => (
          <div key={e.id} className="grid gap-3 py-5 lg:grid-cols-[auto_1fr_auto] lg:items-center">
            {e.posterUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={e.posterUrl} alt="" className="h-24 w-20 rounded object-cover ring-1 ring-rule" />
            ) : (
              <div className="flex h-24 w-20 items-center justify-center rounded bg-rule text-xs text-muted">No poster</div>
            )}
            <div>
              <p className="text-2xl font-semibold">
                {e.name} {e.isCurrent && <span className="ml-2 rounded bg-signal px-2 py-0.5 text-sm text-ink">Public now</span>}
              </p>
              <p className="text-sm text-muted">
                {formatEventDates(e.startDate, e.endDate)} · {e.venue} · /events/{e.slug}
              </p>
              <div className="mt-2 flex flex-wrap gap-3 text-sm">
                <Link href={`/events/${e.slug}`} className="text-signal underline underline-offset-4">Public page</Link>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {!e.isCurrent && (
                <ActionForm action={setCurrentEventAction}>
                  <input type="hidden" name="eventId" value={e.id} />
                  <SubmitButton className={ghostBtn}>Show publicly</SubmitButton>
                </ActionForm>
              )}
              {!e.isCurrent && (
                <ActionForm action={deleteEventAction} className="flex items-center gap-2 text-sm">
                  <input type="hidden" name="eventId" value={e.id} />
                  <label className="flex items-center gap-1">
                    <input type="checkbox" name="confirm" value="yes" className="accent-red-700" /> Confirm
                  </label>
                  <SubmitButton className={dangerBtn} pendingText="Deleting…">Delete</SubmitButton>
                </ActionForm>
              )}
            </div>
          </div>
        ))}
      </div>

      <h2 className="mt-14 text-4xl font-800">New event</h2>
      <ActionForm action={createEventAction} className="mt-6 grid max-w-2xl gap-5 sm:grid-cols-2">
        <EventFields makeCurrentOption />
        <SubmitButton className={`${primaryBtn} justify-self-start sm:col-span-2`} pendingText="Creating…">Create event</SubmitButton>
      </ActionForm>
    </section>
  );
}
