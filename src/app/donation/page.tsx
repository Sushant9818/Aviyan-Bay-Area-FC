import Link from "next/link";

export const dynamic = "force-dynamic";

const tiers = [
  { amount: "$25", text: "Provides sports equipment for one participant." },
  { amount: "$50", text: "Sponsors a youth athlete for one month." },
  { amount: "$100", text: "Funds a community event for 20 families." },
];

export default function DonationPage() {
  return (
    <section className="mx-auto max-w-5xl px-5 py-12">
      <h1 className="text-4xl font-extrabold text-ink md:text-5xl">Support our mission</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Aviyan Bay Area is a non-profit. Your gift funds inclusive sports and recreation programs across the San Francisco Bay Area.
      </p>

      <ul className="mt-10 grid gap-px bg-rule sm:grid-cols-3">
        {tiers.map((t) => (
          <li key={t.amount} className="bg-paper p-6">
            <p className="score text-5xl font-800">{t.amount}</p>
            <p className="mt-3 text-lg">{t.text}</p>
          </li>
        ))}
      </ul>

      <div className="mt-12 max-w-2xl">
        <h2 className="text-3xl font-800">Other ways to help</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-lg">
          <li>Volunteer at our events.</li>
          <li>Share our mission with friends and family.</li>
          <li>Take part in our programs.</li>
        </ul>
        <p className="mt-6 text-lg">
          To donate, contact us at{" "}
          <a href="mailto:Support@aviyanbayarea.com" className="font-semibold text-signal underline underline-offset-4">Support@aviyanbayarea.com</a>.
          Online giving is coming soon.
        </p>
        <Link href="/contact" className="mt-4 inline-block font-semibold text-signal underline underline-offset-4">More contact details</Link>
      </div>
    </section>
  );
}
