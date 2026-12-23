import { useState } from "react";
import { cn } from "cn";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

const control = "focus-mark text-white hover:bg-white/15 hover:text-white";

type GalleryPhoto = {
  alt: string;
  src: string;
  width: number;
  height: number;
  thumbnail: string;
  thumbnailSrcSet: string;
};

export default function GalleryLightbox({
  photos,
  title,
}: {
  photos: GalleryPhoto[];
  title: string;
}) {
  const [active, setActive] = useState(0);
  const selected = photos[active];

  if (!selected) return null;

  function navigate(direction: number) {
    setActive((index) => (index + direction + photos.length) % photos.length);
  }

  return (
    <Dialog>
      <div className="vf-gallery-grid grid w-full grid-cols-3 gap-[clamp(1rem,2vw,3rem)] max-md:grid-cols-1 max-md:gap-6">
        {photos.map((photo, index) => (
          <figure key={photo.src} className="min-w-0 overflow-hidden rounded-[7px]">
            <DialogTrigger
              className="vf-gallery-trigger block w-full cursor-zoom-in focus-mark text-left"
              aria-label={`Open ${title} photo ${index + 1} of ${photos.length}`}
              onClick={() => setActive(index)}
            >
              <img
                className="aspect-460/500 w-full object-cover max-md:aspect-[1.82]"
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
        className="vf-lightbox-popup flex h-[min(94vh,960px)] w-[min(94vw,1440px)] max-w-none flex-col items-center justify-center gap-4 rounded-none bg-[#111] p-[clamp(1rem,2vw,2.5rem)] text-white shadow-[0_1rem_4rem_rgb(0_0_0/30%)] ring-0 max-sm:h-dvh max-sm:w-screen max-sm:p-4 sm:max-w-none"
        showCloseButton={false}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") {
            event.preventDefault();
            navigate(1);
          }
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            navigate(-1);
          }
        }}
      >
        <DialogTitle className="sr-only">{title} photography</DialogTitle>
        <DialogClose
          className={cn(control, "absolute top-3 right-3")}
          aria-label="Close image viewer"
          render={<Button variant="ghost" size="icon-lg" />}
        >
          <X aria-hidden="true" />
        </DialogClose>
        <img
          className="vf-lightbox-image max-h-[calc(94vh-10rem)] w-auto max-w-full object-contain max-sm:max-h-[calc(100dvh-9rem)]"
          src={selected.src}
          alt={selected.alt}
          width={selected.width}
          height={selected.height}
        />
        <div className="vf-lightbox-toolbar flex items-center justify-center gap-5">
          <Button
            className={control}
            variant="ghost"
            size="icon-lg"
            aria-label="Previous photo"
            onClick={() => navigate(-1)}
          >
            <ChevronLeft aria-hidden="true" />
          </Button>
          <span
            className="min-w-14 text-center font-serif text-[.9rem] leading-[1.4]"
            aria-live="polite"
          >
            {active + 1} / {photos.length}
          </span>
          <Button
            className={control}
            variant="ghost"
            size="icon-lg"
            aria-label="Next photo"
            onClick={() => navigate(1)}
          >
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
