"use client";

import Image from "next/image";

import { getBlurDataUrl } from "@/lib/format";

type GalleryImageProps = {
  src: string;
  alt: string;
  onClick: () => void;
};

export function GalleryImage({ src, alt, onClick }: GalleryImageProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative block w-full overflow-hidden rounded-xl border border-black/10 bg-zinc-200/70 text-left shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-black/20 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:border-white/10 dark:bg-zinc-800/70 dark:hover:border-white/20 dark:focus-visible:outline-zinc-100"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
          className="object-cover transition-[filter] duration-300 group-hover:brightness-105"
          loading="lazy"
          placeholder="blur"
          blurDataURL={getBlurDataUrl(800, 600)}
        />
      </div>
    </button>
  );
}
