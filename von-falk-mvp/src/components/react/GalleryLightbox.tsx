import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

type GalleryPhoto = {
  alt: string;
  src: string;
  width: number;
  height: number;
  thumbnail: string;
  thumbnailSrcSet: string;
};

export default function GalleryLightbox({ photos, title }: { photos: GalleryPhoto[]; title: string }) {
  const [active, setActive] = useState<number | null>(null);
  const openingThumbnail = useRef<HTMLButtonElement | null>(null);
  function closeViewer() {
    setActive(null);
    requestAnimationFrame(() => requestAnimationFrame(() => openingThumbnail.current?.focus({ preventScroll: true })));
  }

  if (!photos.length) return null;
  const selected = photos[active ?? 0];

  function navigate(direction: number) {
    setActive((index) => index === null ? null : (index + direction + photos.length) % photos.length);
  }

  return (
    <>
      <div className="vf-gallery-grid">
        {photos.map((photo, index) => (
        <figure key={photo.src}>
          <button
            type="button"
            className="vf-gallery-trigger"
            aria-label={`Open ${title} photo ${index + 1} of ${photos.length}`}
            onClick={(event) => { openingThumbnail.current = event.currentTarget; setActive(index); }}
          >
            <img
              src={photo.thumbnail}
              srcSet={photo.thumbnailSrcSet}
              sizes="(min-width: 768px) 33vw, 100vw"
              alt={photo.alt}
              loading="lazy"
              decoding="async"
              width={photo.width}
              height={photo.height}
            />
          </button>
        </figure>
      ))}
      </div>
      <Dialog open={active !== null} onOpenChange={(isOpen) => { if (!isOpen) closeViewer(); }}>
        <DialogContent
          className="vf-lightbox-popup"
          showCloseButton={false}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") { event.preventDefault(); navigate(1); }
            if (event.key === "ArrowLeft") { event.preventDefault(); navigate(-1); }
          }}
        >
          <DialogTitle className="sr-only">{title} photography</DialogTitle>
          <Button
            type="button"
            variant="ghost"
            size="icon-lg"
            className="vf-lightbox-close"
            aria-label="Close image viewer"
            onClick={closeViewer}
          >
            <X aria-hidden="true" />
          </Button>
          <img className="vf-lightbox-image" src={selected.src} alt={selected.alt} width={selected.width} height={selected.height} />
          <div className="vf-lightbox-toolbar">
            <Button type="button" variant="ghost" size="icon-lg" aria-label="Previous photo" onClick={() => navigate(-1)}>
              <ChevronLeft aria-hidden="true" />
            </Button>
            <span aria-live="polite">{(active ?? 0) + 1} / {photos.length}</span>
            <Button type="button" variant="ghost" size="icon-lg" aria-label="Next photo" onClick={() => navigate(1)}>
              <ChevronRight aria-hidden="true" />
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
