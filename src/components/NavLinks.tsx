"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Main nav with the current section highlighted.
export function NavLinks({ items }: { items: { href: string; label: string }[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="flex flex-wrap gap-x-2 gap-y-1 text-base font-medium">
      {items.map((n) => {
        const active = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
        return (
          <Link
            key={n.href}
            href={n.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-full px-3 py-1.5 transition-colors ${active ? "bg-signal/15 font-semibold text-signal" : "text-ink hover:bg-signal/10 hover:text-signal"}`}
          >
            {n.label}
          </Link>
        );
      })}
    </nav>
  );
}
