"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { CategoryName } from "@prisma/client";
import * as t from "@/lib/tournament";
import { DataError } from "@/lib/tournament";
import { isCategoryValue } from "@/lib/rules";
import { fromPacificInput } from "@/lib/time";
import type { ActionState } from "@/components/ActionForm";
import { logoFrom } from "@/lib/team-logos";
import { cookies } from "next/headers";
import { PIN_LOCK_MINUTES, PIN_MAX_FAILURES, PIN_PATTERN, checkPin, hashPin } from "@/lib/pin";
import { requireTeamAccess, teamCookieName } from "@/lib/team-access";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

async function assertRegistrationOpen(tournamentId: string) {
  const event = await t.getTournament({ id: tournamentId });
  if (new Date() > event.regCloseAt) throw new DataError("Registration is closed.");
}

export async function createTeamAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const tournamentId = str(fd, "tournamentId");
  const name = str(fd, "name");
  const category = str(fd, "category");
  if (!name) return { error: "Enter a team name." };
  if (!isCategoryValue(category)) return { error: "Pick a category." };
  const captainName = str(fd, "captainName");
  const captainPhone = str(fd, "captainPhone");
  const captainEmail = str(fd, "captainEmail");
  if (!captainName || !captainPhone || !captainEmail) return { error: "Enter manager name, phone and email." };
  const pin = str(fd, "pin");
  if (!PIN_PATTERN.test(pin)) return { error: "Choose a 4-digit PIN. You need it to edit players later." };

  let teamId: string;
  try {
    await assertRegistrationOpen(tournamentId);
    const logoUrl = await logoFrom(fd);
    const team = await t.createTeam(tournamentId, {
      name,
      category: category as CategoryName,
      captainName,
      captainPhone,
      captainEmail,
      logoUrl,
      editPinHash: hashPin(pin),
    });
    teamId = team.id;
  } catch (e) {
    if (e instanceof DataError || (e instanceof Error && /logo/i.test(e.message))) return { error: (e as Error).message };
    console.error(e);
    return { error: "Something went wrong. Try again." };
  }
  revalidatePath("/", "layout");
  redirect(`/register/${teamId}`);
}

export async function addPlayerPublic(teamId: string, _p: ActionState, fd: FormData): Promise<ActionState> {
  const dob = fromPacificInput(`${str(fd, "dateOfBirth")}T00:00`);
  try {
    const team = await requireTeamAccess(teamId);
    await assertRegistrationOpen(team.category.tournamentId);
    if (!dob) throw new DataError("Enter a valid date of birth.");
    await t.addPlayer(teamId, {
      fullName: str(fd, "fullName"),
      jerseyNumber: Number(fd.get("jerseyNumber")),
      position: str(fd, "position") || "MF",
      dateOfBirth: dob,
    });
  } catch (e) {
    if (e instanceof DataError) return { error: e.message };
    console.error(e);
    return { error: "Something went wrong. Try again." };
  }
  revalidatePath("/", "layout");
  return { ok: "Player added." };
}

// Edit one player on a team's registration page. Player must belong to that team.
export async function updatePlayerPublic(teamId: string, playerId: string, _p: ActionState, fd: FormData): Promise<ActionState> {
  try {
    const team = await requireTeamAccess(teamId);
    await assertRegistrationOpen(team.category.tournamentId);
    if (!team.players.some((p) => p.id === playerId)) throw new DataError("Player not found on this team.");
    const dob = fromPacificInput(`${str(fd, "dateOfBirth")}T00:00`);
    if (!dob) throw new DataError("Enter a valid date of birth.");
    await t.updatePlayer(playerId, {
      fullName: str(fd, "fullName"),
      jerseyNumber: Number(fd.get("jerseyNumber")),
      position: str(fd, "position") || "MF",
      dateOfBirth: dob,
    });
  } catch (e) {
    if (e instanceof DataError) return { error: e.message };
    console.error(e);
    return { error: "Something went wrong. Try again." };
  }
  revalidatePath("/", "layout");
  return { ok: "Player updated." };
}

// Remove one player from a team's registration page. Confirm box required.
export async function removePlayerPublic(teamId: string, _p: ActionState, fd: FormData): Promise<ActionState> {
  if (str(fd, "confirm") !== "yes") return { error: "Tick 'Confirm delete' first." };
  try {
    const team = await requireTeamAccess(teamId);
    await assertRegistrationOpen(team.category.tournamentId);
    const playerId = str(fd, "playerId");
    if (!team.players.some((p) => p.id === playerId)) throw new DataError("Player not found on this team.");
    await t.deletePlayer(playerId);
  } catch (e) {
    if (e instanceof DataError) return { error: e.message };
    console.error(e);
    return { error: "Something went wrong. Try again." };
  }
  revalidatePath("/", "layout");
  return { ok: "Player removed." };
}

// Enter the team PIN on the registration page. Sets a browser cookie on success.
export async function verifyTeamPin(teamId: string, _p: ActionState, fd: FormData): Promise<ActionState> {
  const pin = str(fd, "pin");
  if (!PIN_PATTERN.test(pin)) return { error: "Enter your 4-digit PIN." };
  try {
    const row = await t.getTeamPin(teamId);
    if (!row) throw new DataError("Team not found.");
    if (!row.editPinHash) throw new DataError("This team has no PIN. Ask the club to set one.");
    if (row.editPinLockedUntil && row.editPinLockedUntil > new Date()) {
      throw new DataError(`Too many wrong PINs. Try again after ${row.editPinLockedUntil.toLocaleTimeString("en-US", { timeZone: "America/Los_Angeles" })} PT.`);
    }
    if (!checkPin(pin, row.editPinHash)) {
      const { locked } = await t.recordPinFailure(teamId, PIN_MAX_FAILURES, PIN_LOCK_MINUTES);
      return { error: locked ? `Too many wrong PINs. Locked for ${PIN_LOCK_MINUTES} minutes.` : "Wrong PIN." };
    }
    await t.clearPinFailures(teamId);
    const jar = await cookies();
    jar.set(teamCookieName(teamId), row.editPinHash, {
      path: "/register",
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7,
    });
  } catch (e) {
    if (e instanceof DataError) return { error: e.message };
    console.error(e);
    return { error: "Something went wrong. Try again." };
  }
  revalidatePath("/register", "layout");
  return { ok: "Unlocked." };
}
