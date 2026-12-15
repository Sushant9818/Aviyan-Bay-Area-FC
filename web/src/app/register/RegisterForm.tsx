"use client";

import { ActionForm, SubmitButton, inputClass, primaryBtn } from "@/components/ActionForm";
import { CATEGORY_OPTIONS } from "@/lib/rules";
import { createTeamAction } from "./actions";

export function RegisterForm({ tournamentId }: { tournamentId: string }) {
  return (
    <ActionForm action={createTeamAction} className="grid max-w-xl gap-5">
      <input type="hidden" name="tournamentId" value={tournamentId} />
      <label className="block">
        <span className="font-semibold">Team name</span>
        <input name="name" required className={inputClass} />
      </label>
      <fieldset>
        <legend className="font-semibold">Category</legend>
        <div className="mt-2 flex flex-wrap gap-3">
          {CATEGORY_OPTIONS.map((c) => (
            <label key={c.value} className="flex cursor-pointer items-center gap-2 rounded border border-rule bg-white px-4 py-2 has-[:checked]:border-signal has-[:checked]:bg-signal/15">
              <input type="radio" name="category" value={c.value} required className="accent-signal" />
              {c.label}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block">
        <span className="font-semibold">Team logo (optional)</span>
        <input name="logo" type="file" accept="image/png,image/jpeg,image/webp" className={`${inputClass} py-1.5`} />
        <span className="text-xs text-muted">PNG, JPEG or WebP, up to 5 MB.</span>
      </label>
      <label className="block">
        <span className="font-semibold">Manager name</span>
        <input name="captainName" required className={inputClass} />
      </label>
      <label className="block">
        <span className="font-semibold">Edit PIN (4 digits)</span>
        <input name="pin" inputMode="numeric" pattern="\d{4}" maxLength={4} required placeholder="e.g. 4821" className={inputClass} />
        <span className="text-xs text-muted">You need this PIN to add or change players later. Keep it safe.</span>
      </label>
      <label className="block">
        <span className="font-semibold">Manager phone</span>
        <input name="captainPhone" type="tel" required className={inputClass} />
      </label>
      <label className="block">
        <span className="font-semibold">Manager email</span>
        <input name="captainEmail" type="email" required className={inputClass} />
      </label>
      <SubmitButton className={`${primaryBtn} justify-self-start`} pendingText="Creating team…">
        Create team and add players
      </SubmitButton>
    </ActionForm>
  );
}
