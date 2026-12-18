import Link from "next/link";
import { listTeams } from "@/lib/tournament";
import { publicEvent } from "@/lib/public-event";
import { formatDay, formatEventDates, formatPacific } from "@/lib/time";
import { CATEGORY_OPTIONS } from "@/lib/rules";

export const dynamic = "force-dynamic";

export default async function Home() {
  const event = await publicEvent();
  const approved = await listTeams(event.id, { approvedOnly: true });

  return (
    <>
      <section className="mx-auto max-w-6xl px-5 py-16 md:py-24">
        <div className="grid items-center gap-12 md:grid-cols-2">
          <div>
            <h1 className="text-5xl font-extrabold leading-tight text-ink md:text-6xl">
              Enriching Communities Through <span className="text-signal">Sports &amp; Recreation</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted">
              Since 2018, Aviyan Bay Area has been promoting physical wellness, social interaction, and community spirit through inclusive
              sports and recreational programs in the San Francisco Bay Area.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/events" className="rounded-full bg-signal px-7 py-3 font-semibold text-white hover:bg-ink">
                View Our Events
              </Link>
              <Link href="/donation" className="rounded-full border-2 border-signal px-7 py-3 font-semibold text-signal hover:bg-signal hover:text-white">
                Support Our Mission
              </Link>
            </div>
            <p className="mt-6 text-sm text-muted">
              Next event: <span className="font-semibold text-ink">{event.name}</span>, {formatEventDates(event.startDate, event.endDate)} at {event.venue}.
            </p>
          </div>
          <div className="flex justify-center">
            <div className="flex h-72 w-72 items-center justify-center rounded-full bg-white p-8 shadow-xl md:h-96 md:w-96">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/abafc-logo.png" alt="Aviyan Bay Area FC logo" className="h-full w-full object-contain" />
            </div>
          </div>
        </div>
        <dl className="mt-16 grid grid-cols-3 gap-6 text-center">
          <div>
            <dt className="text-sm text-muted md:text-base">Years of Service</dt>
            <dd className="score text-4xl font-extrabold text-signal md:text-5xl">7+</dd>
          </div>
          <div>
            <dt className="text-sm text-muted md:text-base">Community Members</dt>
            <dd className="score text-4xl font-extrabold text-signal md:text-5xl">500+</dd>
          </div>
          <div>
            <dt className="text-sm text-muted md:text-base">Events Organized</dt>
            <dd className="score text-4xl font-extrabold text-signal md:text-5xl">100+</dd>
          </div>
        </dl>
      </section>

      <section className="border-t border-rule">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <h2 className="text-5xl font-800">About Aviyan Bay Area</h2>
            <p className="mt-6 text-lg">
              A non-profit founded in 2018 to enrich San Francisco Bay Area communities through inclusive sports and recreation.
              We promote physical wellness, social connection and community spirit.
            </p>
            <dl className="mt-8 grid grid-cols-3 gap-4">
              <div><dt className="text-sm text-muted">Years of service</dt><dd className="score text-5xl font-800">7+</dd></div>
              <div><dt className="text-sm text-muted">Community members</dt><dd className="score text-5xl font-800">500+</dd></div>
              <div><dt className="text-sm text-muted">Events organized</dt><dd className="score text-5xl font-800">100+</dd></div>
            </dl>
          </div>
          <div>
            <h2 className="text-4xl font-800">What we do</h2>
            <ul className="mt-6 divide-y divide-rule border-y border-rule">
              {[
                ["Community Soccer Tournament", "Annual, 32 teams, 2 days at Golden Gate Park. Jersey, refreshments and awards included."],
                ["Youth Basketball League", "Saturdays, September to March, ages 8–17, with certified coaches."],
                ["Family Fun Run", "Monthly 5K family run on the first Sunday. 1K and 3K options. Breakfast and kids' activities."],
                ["Swimming Classes", "Year-round, all ages, from beginner to competitive prep. Adaptive programs included."],
                ["Community Picnic", "Annual at Crissy Field for about 500 families. Free admission."],
                ["Tennis Workshops", "Weekly on Wednesday evenings with USPTA-certified coaches. Equipment provided."],
              ].map(([title, text]) => (
                <li key={title} className="py-4">
                  <p className="text-xl font-semibold">{title}</p>
                  <p className="mt-1 text-muted">{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="border-t border-rule">
        <div className="mx-auto max-w-6xl px-5 py-12">
          <h2 className="text-4xl font-800">Key dates</h2>
          <dl className="mt-6 grid gap-6 sm:grid-cols-3">
            <div>
              <dt className="text-muted">Registration closes</dt>
              <dd className="text-2xl font-semibold">{formatDay(event.regCloseAt)}</dd>
            </div>
            <div>
              <dt className="text-muted">Tie-sheet draw</dt>
              <dd className="text-2xl font-semibold">{event.drawDate ? formatDay(event.drawDate) : "To be announced"}</dd>
              {event.drawVenue && <dd className="text-sm text-muted">{event.drawVenue}</dd>}
            </div>
            <div>
              <dt className="text-muted">Tournament</dt>
              <dd className="text-2xl font-semibold">{formatEventDates(event.startDate, event.endDate)}</dd>
            </div>
          </dl>
        </div>
      </section>
    </>
  );
}
