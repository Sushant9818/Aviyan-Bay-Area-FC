import "server-only";
import { createClient } from "@/lib/supabase/server";

const BUCKET = "team-logos";
export const MAX_LOGO_BYTES = 5 * 1024 * 1024;
const TYPES = ["image/png", "image/jpeg", "image/webp"];

// Validates and uploads a team logo. Works for public registration (no sign-in needed).
export async function uploadTeamLogo(file: File): Promise<string> {
  if (!TYPES.includes(file.type)) throw new Error("Logo must be a PNG, JPEG or WebP image.");
  if (file.size > MAX_LOGO_BYTES) throw new Error("Logo is larger than 5 MB.");
  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const name = `${crypto.randomUUID()}.${ext}`;
  const supabase = await createClient();
  const { error } = await supabase.storage.from(BUCKET).upload(name, file, { contentType: file.type, cacheControl: "3600" });
  if (error) throw new Error("Logo upload failed. Try again, or skip the logo.");
  return supabase.storage.from(BUCKET).getPublicUrl(name).data.publicUrl;
}

// Optional logo from a form: returns undefined when no file was chosen.
export async function logoFrom(fd: FormData): Promise<string | undefined> {
  const file = fd.get("logo");
  if (!(file instanceof File) || file.size === 0) return undefined;
  return uploadTeamLogo(file);
}
