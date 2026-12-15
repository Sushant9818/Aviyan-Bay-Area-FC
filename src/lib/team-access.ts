import "server-only";
import { cookies } from "next/headers";
import { DataError, getTeam, type TeamRow } from "./tournament";

export const teamCookieName = (teamId: string) => `team_edit_${teamId}`;

// True when this browser entered the team's PIN. The cookie holds the stored PIN hash,
// so it only matches while the PIN stays the same.
export async function hasTeamAccess(team: { id: string; editPinHash: string | null }) {
  if (!team.editPinHash) return false;
  const jar = await cookies();
  return jar.get(teamCookieName(team.id))?.value === team.editPinHash;
}

// Throws unless the team's PIN was entered in this browser. Used by every public edit action.
export async function requireTeamAccess(teamId: string): Promise<TeamRow> {
  const team = await getTeam(teamId);
  if (!team) throw new DataError("Team not found.");
  if (!(await hasTeamAccess(team))) throw new DataError("Enter the team PIN first.");
  return team;
}
