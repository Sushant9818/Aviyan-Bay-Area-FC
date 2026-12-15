"use client";

import { useActionState } from "react";
import { sendMagicLink, type LoginState } from "./actions";

const initial: LoginState = {};

export function LoginForm() {
  const [state, action, pending] = useActionState(sendMagicLink, initial);

  if (state.sent) {
    return (
      <p role="status" className="text-lg">
        Sign-in link sent to <span className="font-semibold">{state.sent}</span>. Open it on this device.
      </p>
    );
  }

  return (
    <form action={action} className="grid max-w-md gap-4">
      <label>
        <span className="font-semibold">Email</span>
        <input name="email" type="email" required autoComplete="email" className="mt-1 w-full rounded border border-rule bg-white px-3 py-2 focus:border-signal focus:outline-none" />
      </label>
      {state.error && <p role="alert" className="font-semibold text-red-700">{state.error}</p>}
      <button disabled={pending} className="justify-self-start rounded bg-ink px-6 py-3 font-semibold text-paper hover:bg-signal hover:text-ink disabled:opacity-60">
        {pending ? "Sending…" : "Email me a sign-in link"}
      </button>
    </form>
  );
}
