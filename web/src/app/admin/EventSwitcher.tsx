"use client";

import { ActionForm, SubmitButton, inputClass } from "@/components/ActionForm";
import { setActiveEventAction } from "./actions";

export function EventSwitcher({ events, activeId }: { events: { id: string; name: string; isCurrent: boolean }[]; activeId: string }) {
  return (
    <ActionForm action={setActiveEventAction} className="flex items-center gap-2 text-sm">
      <label className="flex items-center gap-2">
        <span className="text-paper/70">Event</span>
        <select name="eventId" defaultValue={activeId} className={`${inputClass} mt-0 py-1 text-ink`}>
          {events.map((e) => (
            <option key={e.id} value={e.id}>
              {e.name}{e.isCurrent ? " (public)" : ""}
            </option>
          ))}
        </select>
      </label>
      <SubmitButton className="rounded bg-signal px-3 py-1 font-semibold text-ink hover:bg-paper" pendingText="…">Switch</SubmitButton>
    </ActionForm>
  );
}
