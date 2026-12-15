import "server-only";
import { createClient } from "@/lib/supabase/server";

const BUCKET = "posters";

// Uploads an event poster as the signed-in admin and returns its public URL.
export async function uploadPoster(file: File) {
  const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const name = `${Date.now()}-${safe}`;
  const supabase = await createClient();
  const { error } = await supabase.storage.from(BUCKET).upload(name, file, {
    contentType: file.type,
    cacheControl: "3600",
  });
  if (error) throw new Error("Poster upload failed. Check that you are signed in as admin.");
  return supabase.storage.from(BUCKET).getPublicUrl(name).data.publicUrl;
}
