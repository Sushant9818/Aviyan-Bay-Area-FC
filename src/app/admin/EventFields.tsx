import { inputClass } from "@/components/ActionForm";
import { toPacificInput } from "@/lib/time";

type Defaults = {
  name: string;
  slug: string | null;
  venue: string;
  startDate: Date;
  endDate: Date;
  regCloseAt: Date;
  drawDate: Date | null;
  drawVenue: string | null;
  entryFee: number;
  posterUrl?: string | null;
  kind?: string;
  details?: string | null;
};

const dateInput = (d: Date | null) => (d ? toPacificInput(d).slice(0, 10) : "");

// Shared event form fields. Pass defaults to edit, leave out to create.
export function EventFields({ d, makeCurrentOption = false }: { d?: Defaults; makeCurrentOption?: boolean }) {
  return (
    <>
      <label className="sm:col-span-2">
        <span className="font-semibold">Event name</span>
        <input name="name" defaultValue={d?.name} placeholder="Aviyan Bay Cup 2027" required className={inputClass} />
      </label>
      <label>
        <span className="font-semibold">Web address</span>
        <input name="slug" defaultValue={d?.slug ?? ""} placeholder="aviyan-bay-cup-2027" pattern="[a-z0-9]+(-[a-z0-9]+)*" required className={inputClass} />
        <span className="text-xs text-muted">Lowercase letters, numbers and dashes. Used in /events/…</span>
      </label>
      <label>
        <span className="font-semibold">Venue</span>
        <input name="venue" defaultValue={d?.venue} required className={inputClass} />
      </label>
      <label>
        <span className="font-semibold">First day</span>
        <input name="startDate" type="date" defaultValue={dateInput(d?.startDate ?? null)} required className={inputClass} />
      </label>
      <label>
        <span className="font-semibold">Last day</span>
        <input name="endDate" type="date" defaultValue={dateInput(d?.endDate ?? null)} required className={inputClass} />
      </label>
      <label>
        <span className="font-semibold">Registration closes</span>
        <input name="regCloseAt" type="datetime-local" defaultValue={d ? toPacificInput(d.regCloseAt) : ""} required className={inputClass} />
      </label>
      <label>
        <span className="font-semibold">Entry fee ($)</span>
        <input name="entryFee" type="number" min={0} defaultValue={d?.entryFee ?? 750} required className={inputClass} />
      </label>
      <label>
        <span className="font-semibold">Draw date</span>
        <input name="drawDate" type="date" defaultValue={dateInput(d?.drawDate ?? null)} className={inputClass} />
      </label>
      <label>
        <span className="font-semibold">Draw venue</span>
        <input name="drawVenue" defaultValue={d?.drawVenue ?? ""} className={inputClass} />
      </label>
      <fieldset className="sm:col-span-2">
        <legend className="font-semibold">Event type</legend>
        <div className="mt-2 flex flex-wrap gap-4 text-sm">
          <label className="flex items-center gap-2">
            <input type="radio" name="kind" value="TEAM" defaultChecked={(d?.kind ?? "TEAM") === "TEAM"} className="accent-signal" />
            Team tournament (teams, draw, standings)
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" name="kind" value="INFO" defaultChecked={d?.kind === "INFO"} className="accent-signal" />
            Info event (poster and details only)
          </label>
        </div>
      </fieldset>
      <label className="sm:col-span-2">
        <span className="font-semibold">Details (info events)</span>
        <textarea name="details" rows={5} defaultValue={d?.details ?? ""} placeholder={"One line per item, e.g.\nFormat: 1v1, best of 3\nPrizes: Cash, trophies, medals\nContact: Rajiv +1 (510) 289-6522"} className={inputClass} />
      </label>
      <label className="sm:col-span-2">
        <span className="font-semibold">Poster (flyer)</span>
        {d?.posterUrl && (
          <span className="mt-1 block text-sm text-muted">Current poster set. Choose a file only to replace it.</span>
        )}
        <input name="poster" type="file" accept="image/*" className={`${inputClass} py-1.5`} />
      </label>
      {makeCurrentOption && (
        <label className="flex items-center gap-2 sm:col-span-2">
          <input type="checkbox" name="makeCurrent" className="accent-signal" />
          Show this event on the public site now
        </label>
      )}
    </>
  );
}
