import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { activeEvent } from "@/lib/active-event";
import { listEvents } from "@/lib/tournament";
import { EventSwitcher } from "./EventSwitcher";

export const dynamic = "force-dynamic";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/teams", label: "Teams" },
  { href: "/admin/matches", label: "Matches" },
  { href: "/admin/registrations", label: "Registrations" },
  { href: "/admin/gallery", label: "Gallery" },
  { href: "/admin/settings", label: "Event settings" },
  { href: "/admin/events", label: "Events" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const email = await requireAdmin();
  const [active, events] = await Promise.all([activeEvent(), listEvents()]);
  return (
    <>
      <div className="bg-ink text-paper">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm">
          <nav aria-label="Admin" className="flex flex-wrap gap-5">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="font-semibold hover:text-signal">{l.label}</Link>
            ))}
          </nav>
          <div className="flex flex-wrap items-center gap-4">
            <EventSwitcher
              events={events.map((e) => ({ id: e.id, name: e.name, isCurrent: e.isCurrent }))}
              activeId={active.id}
            />
            <span className="text-paper/70">{email}</span>
            <form action="/auth/signout" method="post">
              <button className="underline underline-offset-4 hover:text-signal">Sign out</button>
            </form>
          </div>
        </div>
      </div>
      {children}
    </>
  );
}
