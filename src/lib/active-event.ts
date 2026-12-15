import "server-only";
import { cookies } from "next/headers";
import { getTournament } from "./tournament";

// The event the admin is working on. Stored in a cookie; falls back to the current event.
export const ACTIVE_EVENT_COOKIE = "abafc_event";

export async function activeEvent() {
  const jar = await cookies();
  const id = jar.get(ACTIVE_EVENT_COOKIE)?.value;
  if (id) {
    try {
      return await getTournament({ id });
    } catch {
      // stale cookie: fall through to the current event
    }
  }
  return getTournament();
}
