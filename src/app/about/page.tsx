import { PageHeader } from "@/components/PageHeader";

export const dynamic = "force-dynamic";

const values = [
  { title: "Inclusivity", text: "Welcoming everyone regardless of skill level or background." },
  { title: "Community", text: "Building lasting connections through shared experiences." },
  { title: "Excellence", text: "Striving for quality in every program we offer." },
];

const doWhat = [
  "Organize inclusive sports programs for all skill levels",
  "Promote physical wellness and healthy lifestyles",
  "Foster social interaction and community building",
  "Create opportunities for personal growth and achievement",
];

const programs = [
  ["Community Soccer Tournament", "Annual, 32 teams, 2 days at Golden Gate Park. Jersey, refreshments and awards included."],
  ["Youth Basketball League", "Saturdays, September to March, ages 8–17, with certified coaches."],
  ["Family Fun Run", "Monthly 5K family run on the first Sunday. 1K and 3K options. Breakfast and kids' activities."],
  ["Swimming Classes", "Year-round, all ages, from beginner to competitive prep. Adaptive programs included."],
  ["Community Picnic", "Annual at Crissy Field for about 500 families. Free admission."],
  ["Tennis Workshops", "Weekly on Wednesday evenings with USPTA-certified coaches. Equipment provided."],
];

const stats = [
  { value: "7+", label: "Years of service" },
  { value: "500+", label: "Community members" },
  { value: "100+", label: "Events organized" },
];

export default function AboutPage() {
  return (
    <section className="mx-auto max-w-6xl space-y-16 px-5 py-12">
      <PageHeader
        title="About Aviyan Bay Area"
        intro="A non-profit founded in 2018. We build stronger communities through the power of sports and recreation."
      />

      <dl className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-rule">
            <dd className="score text-5xl font-extrabold text-signal">{s.value}</dd>
            <dt className="mt-2 text-muted">{s.label}</dt>
          </div>
        ))}
      </dl>

      <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <h2 className="text-3xl font-extrabold text-ink">Our mission</h2>
          <p className="mt-4 text-lg text-muted">
            Aviyan Bay Area is a dedicated non-profit organization established in 2018. Our mission is to enrich San Francisco Bay Area
            communities through inclusive sports and recreational programs. We believe sports can bring people together, promote
            physical wellness, and foster meaningful social connections.
          </p>
          <h3 className="mt-10 text-2xl font-bold text-signal">What we do</h3>
          <ul className="mt-4 space-y-3 text-lg text-ink/80">
            {doWhat.map((t) => (
              <li key={t} className="flex gap-3"><span className="text-signal">●</span>{t}</li>
            ))}
          </ul>
        </div>
        <div className="grid gap-4 self-start">
          {values.map((v) => (
            <div key={v.title} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-rule">
              <h3 className="text-xl font-bold text-ink">{v.title}</h3>
              <p className="mt-2 text-muted">{v.text}</p>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-3xl font-extrabold text-ink">Our programs</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {programs.map(([title, text]) => (
            <li key={title} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-rule">
              <h3 className="text-lg font-bold text-ink">{title}</h3>
              <p className="mt-2 text-muted">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
