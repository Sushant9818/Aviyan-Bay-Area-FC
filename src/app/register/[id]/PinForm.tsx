"use client";

import { ActionForm, SubmitButton, inputClass, primaryBtn } from "@/components/ActionForm";
import { verifyTeamPin } from "../actions";

export function PinForm({ teamId }: { teamId: string }) {
  const action = verifyTeamPin.bind(null, teamId);
  return (
    <ActionForm action={action} className="grid max-w-sm gap-4">
      <label>
        <span className="font-semibold">Team PIN</span>
        <input name="pin" inputMode="numeric" pattern="\d{4}" maxLength={4} required autoComplete="off" className={inputClass} />
        <span className="text-xs text-muted">The 4-digit PIN chosen at registration.</span>
      </label>
      <SubmitButton className={`${primaryBtn} justify-self-start`} pendingText="Checking…">Unlock editing</SubmitButton>
    </ActionForm>
  );
}
