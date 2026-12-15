import { ActionForm, SubmitButton, accentBtn, dangerBtn, inputClass } from "@/components/ActionForm";
import { listPhotos } from "@/lib/gallery";
import { deletePhotoAction, uploadPhotoAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function AdminGallery() {
  const photos = await listPhotos();
  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="text-6xl font-800">Gallery</h1>
      <p className="mt-3 text-muted">Photos show on the public gallery page. JPG, PNG or WebP, up to 10 MB each.</p>

      <ActionForm action={uploadPhotoAction} className="mt-8 flex flex-wrap items-end gap-3 rounded border border-rule bg-white p-5">
        <label className="text-sm">
          <span className="text-muted">Photo</span>
          <input name="photo" type="file" accept="image/*" required className={`${inputClass} w-auto`} />
        </label>
        <SubmitButton className={accentBtn} pendingText="Uploading…">Upload photo</SubmitButton>
      </ActionForm>

      {photos.length === 0 ? (
        <p className="mt-10 text-muted">No photos yet.</p>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((p) => (
            <figure key={p.name} className="overflow-hidden bg-white ring-1 ring-rule">
              <a href={p.url} target="_blank" rel="noopener noreferrer" aria-label="Open photo full size" className="block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.url} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover transition-opacity hover:opacity-90" />
              </a>
              <figcaption className="flex items-center justify-between gap-2 p-3 text-sm">
                <span className="truncate text-muted">{p.name}</span>
                <ActionForm action={deletePhotoAction}>
                  <input type="hidden" name="name" value={p.name} />
                  <SubmitButton className={dangerBtn} pendingText="Removing…">Delete</SubmitButton>
                </ActionForm>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </section>
  );
}
