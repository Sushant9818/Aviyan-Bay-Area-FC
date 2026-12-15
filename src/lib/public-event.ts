import "server-only";
import { notFound } from "next/navigation";
import { getTournament } from "./tournament";

// Public pages show the current event, or the event named in ?event=<slug>.
export async function publicEvent(slug?: string) {
  try {
    return await getTournament(slug ? { slug } : {});
  } catch {
    notFound();
  }
}
