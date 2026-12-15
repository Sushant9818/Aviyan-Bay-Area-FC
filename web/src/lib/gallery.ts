import { createClient } from "@/lib/supabase/server";

const BUCKET = "gallery";
export const MAX_PHOTO_BYTES = 10 * 1024 * 1024;

export type Photo = { name: string; url: string; createdAt: string | null };

export async function listPhotos(): Promise<Photo[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.storage.from(BUCKET).list("", {
    limit: 200,
    sortBy: { column: "created_at", order: "desc" },
  });
  if (error) throw new Error("Could not load photos.");
  return (data ?? [])
    .filter((f) => f.name !== ".emptyFolderPlaceholder")
    .map((f) => ({
      name: f.name,
      url: supabase.storage.from(BUCKET).getPublicUrl(f.name).data.publicUrl,
      createdAt: f.created_at ?? null,
    }));
}

export async function uploadPhoto(file: File) {
  const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const name = `${Date.now()}-${safe}`;
  const supabase = await createClient();
  const { error } = await supabase.storage.from(BUCKET).upload(name, file, {
    contentType: file.type,
    cacheControl: "3600",
  });
  if (error) throw new Error("Upload failed. Check that you are signed in as admin.");
  return name;
}

export async function deletePhoto(name: string) {
  const supabase = await createClient();
  const { error } = await supabase.storage.from(BUCKET).remove([name]);
  if (error) throw new Error("Could not delete the photo.");
}
