"use client";

import { ActionForm, SubmitButton, accentBtn, inputClass } from "@/components/ActionForm";
import { runDrawAction } from "./actions";

export function DrawForm({ tournamentId, category, drawn }: { tournamentId: string; category: string; drawn: boolean }) {
  return (
    <ActionForm action={runDrawAction} className="grid gap-3 sm:grid-cols-[1fr_9rem_auto] sm:items-end">
      <input type="hidden" name="tournamentId" value={tournamentId} />
      <input type="hidden" name="category" value={category} />
      <label className="text-sm">
        <span className="text-muted">Seed (optional, to reproduce a draw)</span>
        <input name="seed" inputMode="numeric" placeholder="Random" className={inputClass} />
      </label>
      <label className="flex items-center gap-2 pb-2 text-sm">
        <input type="checkbox" name="replace" className="accent-signal" />
        {drawn ? "Confirm replace" : "Confirm"}
      </label>
      <SubmitButton className={accentBtn} pendingText="Drawing…">{drawn ? "Re-draw" : "Run draw"}</SubmitButton>
    </ActionForm>
  );
}
