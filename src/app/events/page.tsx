import Link from "next/link";
import { listEvents } from "@/lib/tournament";
import { formatDay, formatEventDates } from "@/lib/time";

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const events = await listEvents();
  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="text-4xl font-extrabold text-ink md:text-5xl">Events</h1>
      <p className="mt-3 text-muted">Tournaments run by Aviyan Bay Area FC.</p>
      <ul className="mt-10 grid gap-px bg-rule sm:grid-cols-2">
        {events.map((e) => (
          <li key={e.id} className="bg-paper">
            <Link href={`/events/${e.slug}`} className="flex gap-5 p-6 hover:bg-white">
              {e.posterUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={e.posterUrl} alt="" className="h-40 w-32 shrink-0 rounded object-cover ring-1 ring-rule" />
              )}
              <span>
                <span className="text-3xl font-800">{e.name}</span>
                <span className="mt-2 block text-muted">{formatEventDates(e.startDate, e.endDate)} · {e.venue}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {events.length === 0 && <p className="mt-10 text-muted">No events yet.</p>}
    </section>
  );
}
