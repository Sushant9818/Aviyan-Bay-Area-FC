import { ActionForm, SubmitButton, primaryBtn } from "@/components/ActionForm";
import { activeEvent } from "@/lib/active-event";
import { saveEventAction } from "../actions";
import { EventFields } from "../EventFields";

export const dynamic = "force-dynamic";

export default async function AdminEventSettings() {
  const event = await activeEvent();
  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="text-6xl font-800">Event settings</h1>
      <p className="mt-3 max-w-xl text-muted">
        Editing <span className="font-semibold">{event.name}</span>. Shown on the public pages for this event. Dates are Pacific time.
      </p>
      <ActionForm action={saveEventAction} className="mt-8 grid max-w-2xl gap-5 sm:grid-cols-2">
        <input type="hidden" name="eventId" value={event.id} />
        <EventFields d={event} />
        <SubmitButton className={`${primaryBtn} justify-self-start sm:col-span-2`}>Save settings</SubmitButton>
      </ActionForm>
    </section>
  );
}
