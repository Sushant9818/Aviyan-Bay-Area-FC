import { LoginForm } from "./LoginForm";

export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="text-6xl font-800">Admin sign in</h1>
      <p className="mt-3 mb-10 max-w-xl text-muted">We send a one-time link to your email. No password.</p>
      {error === "not-admin" && (
        <p role="alert" className="mb-6 font-semibold text-red-700">This email does not have admin access.</p>
      )}
      <LoginForm />
    </section>
  );
}
