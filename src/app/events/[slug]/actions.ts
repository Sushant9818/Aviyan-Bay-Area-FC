"use server";

import { revalidatePath } from "next/cache";
import { DataError } from "@/lib/tournament";
import { registerForEvent } from "@/lib/registrations";
import { fromPacificInput } from "@/lib/time";
import type { ActionState } from "@/components/ActionForm";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

export async function signUpPlayer(tournamentId: string, _p: ActionState, fd: FormData): Promise<ActionState> {
  const dob = fromPacificInput(`${str(fd, "dateOfBirth")}T12:00`);
  if (!dob) return { error: "Enter your date of birth." };
  try {
    await registerForEvent(tournamentId, {
      fullName: str(fd, "fullName"),
      email: str(fd, "email"),
      phone: str(fd, "phone"),
      dateOfBirth: dob,
    });
  } catch (e) {
    if (e instanceof DataError) return { error: e.message };
    console.error(e);
    return { error: "Something went wrong. Try again." };
  }
  revalidatePath("/admin/registrations");
  return { ok: "You are registered. We will contact you with the schedule." };
}
