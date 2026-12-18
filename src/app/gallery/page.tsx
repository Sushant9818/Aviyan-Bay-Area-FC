import { listPhotos } from "@/lib/gallery";
import { EmptyState } from "@/components/EmptyState";

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const photos = await listPhotos();
  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="text-4xl font-extrabold text-ink md:text-5xl">Gallery</h1>
      <p className="mt-3 text-muted">Photos from the club and the tournament.</p>
      {photos.length === 0 ? (
        <EmptyState title="No photos yet" text="Photos from the club and the tournament will appear here." />
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((p) => (
            <figure key={p.name} className="overflow-hidden bg-white ring-1 ring-rule">
              <a href={p.url} target="_blank" rel="noopener noreferrer" aria-label="Open photo full size" className="block focus-visible:outline-offset-[-3px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.url} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover transition-opacity hover:opacity-90" />
              </a>
            </figure>
          ))}
        </div>
      )}
    </section>
  );
}
