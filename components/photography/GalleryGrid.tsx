"use client";

import { useMemo, useState } from "react";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";

import { GalleryImage } from "@/components/photography/GalleryImage";
import { getDictionary, type Locale } from "@/lib/i18n";

type GalleryGridProps = {
  albumTitle: string;
  images: string[];
  locale: Locale;
};

export function GalleryGrid({ albumTitle, images, locale }: GalleryGridProps) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const dict = getDictionary(locale);

  const slides = useMemo(
    () => images.map((src) => ({ src, alt: albumTitle })),
    [albumTitle, images],
  );

  if (images.length === 0) {
    return (
      <section className="rounded-2xl border border-dashed border-black/20 bg-white/60 p-10 text-center text-sm text-zinc-500 dark:border-white/20 dark:bg-zinc-900/60 dark:text-zinc-400">
        {dict.photography.emptyAlbum}
      </section>
    );
  }

  return (
    <>
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {images.map((src, imageIndex) => (
          <GalleryImage
            key={src}
            src={src}
            alt={`${albumTitle} ${imageIndex + 1}`}
            onClick={() => {
              setIndex(imageIndex);
              setOpen(true);
            }}
          />
        ))}
      </section>

      <Lightbox
        open={open}
        close={() => setOpen(false)}
        slides={slides}
        index={index}
        on={{ view: ({ index: nextIndex }) => setIndex(nextIndex) }}
        carousel={{ finite: false }}
      />
    </>
  );
}
