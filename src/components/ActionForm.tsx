"use client";

import { useActionState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";

export type ActionState = { error?: string; ok?: string };

type Action = (prev: ActionState, formData: FormData) => Promise<ActionState>;

// Form wired to a server action. Shows the action's error or success message.
export function ActionForm({ action, children, className }: { action: Action; children: ReactNode; className?: string }) {
  const [state, formAction] = useActionState(action, {});
  return (
    <form action={formAction} className={className}>
      {children}
      {state.error && <p role="alert" className="font-semibold text-red-700 sm:col-span-full">{state.error}</p>}
      {state.ok && <p role="status" className="font-semibold text-green-800 sm:col-span-full">{state.ok}</p>}
    </form>
  );
}

// Disables itself while the surrounding form submits.
export function SubmitButton({ children, className, pendingText = "Saving…" }: { children: ReactNode; className?: string; pendingText?: string }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className={`${className ?? ""} disabled:opacity-60`}>
      {pending ? pendingText : children}
    </button>
  );
}

export const inputClass = "mt-1 w-full rounded border border-rule bg-white px-3 py-2 focus:border-signal focus:outline-none";
export const primaryBtn = "rounded-full bg-signal px-6 py-2.5 font-semibold text-white hover:bg-ink";
export const accentBtn = "rounded-full bg-signal px-5 py-2.5 font-semibold text-white hover:bg-ink";
export const ghostBtn = "rounded-full border border-signal px-4 py-1.5 text-sm font-semibold text-signal hover:bg-signal hover:text-white";
export const dangerBtn = "rounded border border-red-700 px-3 py-1.5 text-sm font-semibold text-red-700 hover:bg-red-700 hover:text-paper";
