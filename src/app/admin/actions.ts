"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { GoalType, MatchStatus, TeamStatus, FeeStatus, CategoryName } from "@prisma/client";
import { requireAdmin } from "@/lib/auth";
import * as t from "@/lib/tournament";
import { DataError } from "@/lib/tournament";
import { fromPacificInput } from "@/lib/time";
import { isCategoryValue } from "@/lib/rules";
import { ACTIVE_EVENT_COOKIE } from "@/lib/active-event";
import { MAX_PHOTO_BYTES, deletePhoto, uploadPhoto } from "@/lib/gallery";
import { uploadPoster } from "@/lib/posters";
import { logoFrom } from "@/lib/team-logos";
import { removeRegistration } from "@/lib/registrations";
import type { ActionState } from "@/components/ActionForm";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const int = (fd: FormData, k: string) => Number(fd.get(k));
const dateOnly = (v: string) => fromPacificInput(`${v}T00:00`);

// Runs an admin write: checks access, turns user errors into messages, refreshes every page.
async function guarded(okMessage: string, fn: () => Promise<unknown>): Promise<ActionState> {
  await requireAdmin();
  try {
    await fn();
  } catch (e) {
    if (e instanceof DataError) return { error: e.message };
    console.error(e);
    return { error: "Something went wrong. Try again." };
  }
  revalidatePath("/", "layout");
  return { ok: okMessage };
}

// ---------- Events ----------

function eventFields(fd: FormData) {
  const start = dateOnly(str(fd, "startDate"));
  const end = dateOnly(str(fd, "endDate"));
  const regClose = fromPacificInput(str(fd, "regCloseAt"));
  if (!start || !end || !regClose) throw new DataError("Enter start, end and registration close dates.");
  const drawDate = str(fd, "drawDate") ? dateOnly(str(fd, "drawDate")) : null;
  return {
    name: str(fd, "name"),
    slug: str(fd, "slug").toLowerCase(),
    venue: str(fd, "venue"),
    startDate: start,
    endDate: end,
    regCloseAt: regClose,
    drawDate,
    drawVenue: str(fd, "drawVenue") || null,
    entryFee: int(fd, "entryFee"),
    kind: str(fd, "kind") === "INFO" ? ("INFO" as const) : ("TEAM" as const),
    details: str(fd, "details") || null,
  };
}

// Poster is optional. Uploaded only when a file is chosen.
async function posterFrom(fd: FormData): Promise<string | undefined> {
  const file = fd.get("poster");
  if (!(file instanceof File) || file.size === 0) return undefined;
  if (!file.type.startsWith("image/")) throw new DataError("Poster must be an image file.");
  if (file.size > MAX_PHOTO_BYTES) throw new DataError("Poster is larger than 10 MB.");
  return uploadPoster(file);
}

export async function createEventAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  return guarded("Event created.", async () => {
    const posterUrl = await posterFrom(fd);
    await t.createEvent({ ...eventFields(fd), posterUrl: posterUrl ?? null, makeCurrent: fd.get("makeCurrent") === "on" });
  });
}

export async function saveEventAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const id = str(fd, "eventId");
  return guarded("Event saved.", async () => {
    const posterUrl = await posterFrom(fd);
    await t.updateEvent(id, { ...eventFields(fd), posterUrl });
  });
}

export async function setCurrentEventAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  return guarded("Public site now shows this event.", () => t.setCurrentEvent(str(fd, "eventId")));
}

export async function deleteEventAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  if (str(fd, "confirm") !== "yes") return { error: "Tick 'Confirm delete' first." };
  return guarded("Event deleted.", () => t.deleteEvent(str(fd, "eventId")));
}

export async function setActiveEventAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = str(fd, "eventId");
  try {
    await t.getTournament({ id });
  } catch {
    return { error: "Event not found." };
  }
  const jar = await cookies();
  jar.set(ACTIVE_EVENT_COOKIE, id, { path: "/admin", httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 24 * 30 });
  revalidatePath("/admin", "layout");
  return { ok: "Switched." };
}

// ---------- Teams ----------

export async function approveTeam(_p: ActionState, fd: FormData) {
  return guarded("Team approved.", () => t.setTeamStatus(str(fd, "teamId"), TeamStatus.APPROVED));
}

export async function rejectTeam(_p: ActionState, fd: FormData) {
  return guarded("Team rejected.", () => t.setTeamStatus(str(fd, "teamId"), TeamStatus.REJECTED));
}

export async function setFee(_p: ActionState, fd: FormData) {
  const next = str(fd, "next") === "PAID" ? FeeStatus.PAID : FeeStatus.UNPAID;
  return guarded(next === FeeStatus.PAID ? "Marked paid." : "Marked unpaid.", () => t.setFeeStatus(str(fd, "teamId"), next));
}

export async function saveTeam(teamId: string, _p: ActionState, fd: FormData) {
  return guarded("Team saved.", async () => {
    const logoUrl = await logoFrom(fd);
    await t.updateTeam(teamId, {
      name: str(fd, "name"),
      captainName: str(fd, "captainName"),
      captainPhone: str(fd, "captainPhone"),
      captainEmail: str(fd, "captainEmail"),
      logoUrl,
    });
  });
}

export async function deleteTeam(_p: ActionState, fd: FormData) {
  if (str(fd, "confirm") !== "yes") return { error: "Tick 'Confirm delete' first." };
  return guarded("Team deleted.", () => t.deleteTeam(str(fd, "teamId")));
}

// ---------- Players ----------

function playerFields(fd: FormData) {
  const dob = dateOnly(str(fd, "dateOfBirth"));
  if (!dob) throw new DataError("Enter a valid date of birth.");
  return {
    fullName: str(fd, "fullName"),
    jerseyNumber: int(fd, "jerseyNumber"),
    position: str(fd, "position") || "MF",
    dateOfBirth: dob,
  };
}

export async function addPlayerAdmin(teamId: string, _p: ActionState, fd: FormData) {
  return guarded("Player added.", () => t.addPlayer(teamId, playerFields(fd)));
}

export async function savePlayer(playerId: string, _p: ActionState, fd: FormData) {
  return guarded("Player saved.", () => t.updatePlayer(playerId, playerFields(fd)));
}

export async function deletePlayer(_p: ActionState, fd: FormData) {
  return guarded("Player removed.", () => t.deletePlayer(str(fd, "playerId")));
}

// ---------- Matches and goals ----------

export async function saveMatch(matchId: string, _p: ActionState, fd: FormData) {
  const status = str(fd, "status") as MatchStatus;
  if (!Object.values(MatchStatus).includes(status)) return { error: "Pick a valid status." };
  const when = str(fd, "scheduledAt");
  return guarded("Match saved.", () =>
    t.updateMatch(matchId, {
      scheduledAt: when ? fromPacificInput(when) : null,
      pitch: str(fd, "pitch"),
      status,
    }),
  );
}

export async function addGoalAdmin(matchId: string, _p: ActionState, fd: FormData) {
  const type = str(fd, "type") as GoalType;
  return guarded("Goal recorded.", () =>
    t.addGoal(matchId, { playerId: str(fd, "playerId"), minute: int(fd, "minute"), type }),
  );
}

export async function deleteGoal(_p: ActionState, fd: FormData) {
  return guarded("Goal removed.", () => t.deleteGoal(str(fd, "goalId")));
}

// ---------- Draw ----------

export async function runDrawAction(_p: ActionState, fd: FormData) {
  const tournamentId = str(fd, "tournamentId");
  const category = str(fd, "category");
  if (!isCategoryValue(category)) return { error: "Unknown category." };
  const seedRaw = str(fd, "seed");
  const seed = seedRaw === "" ? undefined : Number(seedRaw);
  if (seed !== undefined && !Number.isInteger(seed)) return { error: "Seed must be a whole number, or leave it blank." };

  let message = "Draw done.";
  const result = await guarded("", async () => {
    const r = await t.runDraw(tournamentId, category as CategoryName, { seed, replace: fd.get("replace") === "on" });
    message = `Drawn with seed ${r.seed}: ${r.matches} matches.`;
  });
  return result.error ? result : { ok: message };
}

// ---------- Gallery ----------

export async function uploadPhotoAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const file = fd.get("photo");
  if (!(file instanceof File) || file.size === 0) return { error: "Choose a photo first." };
  if (!file.type.startsWith("image/")) return { error: "Only image files can be uploaded." };
  if (file.size > MAX_PHOTO_BYTES) return { error: "Photo is larger than 10 MB." };
  await requireAdmin();
  try {
    await uploadPhoto(file);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Upload failed." };
  }
  revalidatePath("/", "layout");
  return { ok: "Photo uploaded." };
}

export async function deletePhotoAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const name = str(fd, "name");
  if (!name) return { error: "No photo selected." };
  try {
    await deletePhoto(name);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Delete failed." };
  }
  revalidatePath("/", "layout");
  return { ok: "Photo deleted." };
}


// ---------- Event sign-ups ----------

export async function removeRegistrationAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  if (str(fd, "confirm") !== "yes") return { error: "Tick 'Confirm' first." };
  return guarded("Sign-up removed.", () => removeRegistration(str(fd, "id")));
}
