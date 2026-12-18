export const dynamic = "force-dynamic";

export default function ContactPage() {
  return (
    <section className="mx-auto max-w-3xl px-5 py-12">
      <h1 className="text-4xl font-extrabold text-ink md:text-5xl">Contact</h1>
      <p className="mt-3 text-muted">Questions about teams, registration or the tournament.</p>
      <dl className="mt-10 grid gap-6 sm:grid-cols-2">
        <div>
          <dt className="text-muted">Email</dt>
          <dd className="text-xl font-semibold">
            <a href="mailto:Aviyanbayarea@gmail.com" className="underline underline-offset-4 hover:text-signal">Aviyanbayarea@gmail.com</a>
          </dd>
        </div>
        <div>
          <dt className="text-muted">Support</dt>
          <dd className="text-xl font-semibold">
            <a href="mailto:Support@aviyanbayarea.com" className="underline underline-offset-4 hover:text-signal">Support@aviyanbayarea.com</a>
          </dd>
        </div>
        <div>
          <dt className="text-muted">Phone</dt>
          <dd className="text-xl font-semibold">
            <a href="tel:+15102896522" className="underline underline-offset-4 hover:text-signal">(510) 289-6522</a>
          </dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-muted">Based in</dt>
          <dd className="text-xl font-semibold">San Francisco Bay Area, CA</dd>
        </div>
      </dl>
    </section>
  );
}
