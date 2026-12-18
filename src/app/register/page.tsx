import { publicEvent } from "@/lib/public-event";
import { formatDay } from "@/lib/time";
import { RegisterForm } from "./RegisterForm";

export const dynamic = "force-dynamic";

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ event?: string }> }) {
  const { event: slug } = await searchParams;
  const event = await publicEvent(slug);
  const closed = new Date() > event.regCloseAt;
  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="text-4xl font-extrabold text-ink md:text-5xl">Register a team</h1>
      <p className="mt-3 max-w-xl text-muted">
        {event.name}. Entry fee ${event.entryFee}. Registration closes {formatDay(event.regCloseAt)}. The club approves each team before it appears on the site.
      </p>
      <div className="mt-10">
        {closed ? <p role="status" className="text-xl font-semibold">Registration is closed.</p> : <RegisterForm tournamentId={event.id} />}
      </div>
    </section>
  );
}
