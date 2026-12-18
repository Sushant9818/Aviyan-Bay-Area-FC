import type { Metadata } from "next";
import Link from "next/link";
import { Poppins } from "next/font/google";
import { getTournament } from "@/lib/tournament";
import { NavLinks } from "@/components/NavLinks";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Aviyan Bay Area FC",
  description: "Teams, fixtures, results and top scorers for the Aviyan Bay Area FC tournament.",
};

// Tournament name comes from the database, so pages are rendered per request.
export const dynamic = "force-dynamic";

const nav = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/gallery", label: "Gallery" },
  { href: "/events", label: "Events" },
  { href: "/contact", label: "Contact" },
  { href: "/donation", label: "Donation" },
];

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const tournament = await getTournament();
  return (
    <html lang="en" className={`${poppins.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <header className="sticky top-0 z-40 bg-white shadow-sm">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-3">
            <Link href="/" className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/abafc-logo.png" alt="Aviyan Bay Area FC logo" className="h-16 w-16 rounded-full bg-white object-contain ring-1 ring-rule" />
              <span className="text-2xl font-bold text-signal">Aviyan Bay Area</span>
            </Link>
            <NavLinks items={nav} />
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="mt-20 bg-[#374151] text-gray-200">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-3">
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/abafc-logo.png" alt="" className="h-16 w-16 rounded-full bg-white object-contain" />
              <p className="mt-4 text-sm leading-relaxed">
                Enriching San Francisco Bay Area communities through inclusive sports and recreational programs since 2018.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-signal">Quick Links</h3>
              <ul className="mt-3 space-y-2 text-sm">
                {nav.map((n) => (
                  <li key={n.href}><Link href={n.href} className="hover:text-signal">{n.label}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-signal">Contact Info</h3>
              <ul className="mt-3 space-y-2 text-sm">
                <li><a href="mailto:Support@aviyanbayarea.com" className="hover:text-signal">Support@aviyanbayarea.com</a></li>
                <li><a href="mailto:Aviyanbayarea@gmail.com" className="hover:text-signal">Aviyanbayarea@gmail.com</a></li>
                <li>San Francisco Bay Area, CA</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10">
            <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-5 text-center text-sm sm:flex-row sm:justify-between sm:text-left">
              <span>© {new Date().getFullYear()} Aviyan Bay Area. All rights reserved. | Non-Profit Organization</span>
              <Link href="/admin" className="underline underline-offset-4 hover:text-signal">Admin</Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
