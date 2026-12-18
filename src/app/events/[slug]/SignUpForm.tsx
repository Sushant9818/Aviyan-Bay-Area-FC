"use client";

import { ActionForm, SubmitButton, inputClass, primaryBtn } from "@/components/ActionForm";
import { signUpPlayer } from "./actions";

export function SignUpForm({ tournamentId }: { tournamentId: string }) {
  const action = signUpPlayer.bind(null, tournamentId);
  return (
    <ActionForm action={action} className="grid gap-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-rule sm:grid-cols-2">
      <label className="sm:col-span-2">
        <span className="font-semibold">Full name</span>
        <input name="fullName" required autoComplete="name" className={inputClass} />
      </label>
      <label>
        <span className="font-semibold">Email (Gmail)</span>
        <input name="email" type="email" required autoComplete="email" placeholder="name@gmail.com" className={inputClass} />
      </label>
      <label>
        <span className="font-semibold">Phone</span>
        <input name="phone" type="tel" required autoComplete="tel" placeholder="(510) 555-0100" className={inputClass} />
      </label>
      <label className="sm:col-span-2">
        <span className="font-semibold">Date of birth</span>
        <input name="dateOfBirth" type="date" required className={inputClass} />
      </label>
      <SubmitButton className={`${primaryBtn} justify-self-start sm:col-span-2`} pendingText="Registering…">Register for the chess competition</SubmitButton>
    </ActionForm>
  );
}
