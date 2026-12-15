import type { Metadata } from "next";
import Link from "next/link";
import { Barlow, Barlow_Condensed } from "next/font/google";
import { getTournament } from "@/lib/tournament";
import "./globals.css";

const barlow = Barlow({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const barlowCondensed = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Aviyan Bay Area FC",
  description: "Teams, fixtures, results and top scorers for the Aviyan Bay Area FC tournament.",
};

// Tournament name comes from the database, so pages are rendered per request.
export const dynamic = "force-dynamic";

const nav = [
  { href: "/", label: "Home" },
  { href: "/gallery", label: "Gallery" },
  { href: "/events", label: "Events" },
  { href: "/contact", label: "Contact" },
  { href: "/donation", label: "Donation" },
];

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const tournament = await getTournament();
  return (
    <html lang="en" className={`${barlow.variable} ${barlowCondensed.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <header className="bg-ink text-paper">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4">
            <Link href="/" className="flex items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/abafc-logo.png" alt="Aviyan Bay Area FC" className="h-20 w-20 shrink-0 rounded-full bg-paper object-contain" />
              <span className="font-display text-3xl font-semibold">Aviyan Bay Area</span>
            </Link>
            <nav aria-label="Main" className="flex flex-wrap gap-x-5 gap-y-1 text-base font-medium">
              {nav.map((n) => (
                <Link key={n.href} href={n.href} className="hover:text-signal">
                  {n.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="mt-20 border-t border-rule">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-8 text-sm text-muted sm:flex-row sm:justify-between">
            <span>Aviyan Bay Area FC · {tournament.venue}</span>
            <Link href="/admin" className="underline underline-offset-4 hover:text-ink">
              Admin
            </Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
