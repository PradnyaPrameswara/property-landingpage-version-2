import { useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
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
  const [active, setActive] = useState(0);
  const selected = photos[active];

  if (!selected) return null;

  function navigate(direction: number) {
    setActive((index) => (index + direction + photos.length) % photos.length);
  }

  return (
    <Dialog>
      <div className="vf-gallery-grid">
        {photos.map((photo, index) => (
          <figure key={photo.src}>
            <DialogTrigger
              className="vf-gallery-trigger"
              aria-label={`Open ${title} photo ${index + 1} of ${photos.length}`}
              onClick={() => setActive(index)}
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
            </DialogTrigger>
          </figure>
        ))}
      </div>
      <DialogContent
        className="vf-lightbox-popup"
        showCloseButton={false}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") { event.preventDefault(); navigate(1); }
          if (event.key === "ArrowLeft") { event.preventDefault(); navigate(-1); }
        }}
      >
        <DialogTitle className="sr-only">{title} photography</DialogTitle>
        <DialogClose
          className="vf-lightbox-close"
          aria-label="Close image viewer"
          render={<Button variant="ghost" size="icon-lg" />}
        >
          <X aria-hidden="true" />
        </DialogClose>
        <img className="vf-lightbox-image" src={selected.src} alt={selected.alt} width={selected.width} height={selected.height} />
        <div className="vf-lightbox-toolbar">
          <Button variant="ghost" size="icon-lg" aria-label="Previous photo" onClick={() => navigate(-1)}>
            <ChevronLeft aria-hidden="true" />
          </Button>
          <span aria-live="polite">{active + 1} / {photos.length}</span>
          <Button variant="ghost" size="icon-lg" aria-label="Next photo" onClick={() => navigate(1)}>
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
