import Image from "next/image";
import Link from "next/link";

import { formatDate, getBlurDataUrl } from "@/lib/format";
import { getDictionary, type Locale } from "@/lib/i18n";
import type { Album } from "@/types/photography";

type AlbumCardProps = {
  album: Album;
  locale: Locale;
};

export function AlbumCard({ album, locale }: AlbumCardProps) {
  const { metadata } = album;
  const dict = getDictionary(locale);
  const imageLabel = album.imageCount === 1
    ? dict.photography.imageSingular
    : dict.photography.imagePlural;

  return (
    <Link
      href={`/${locale}/photography/${metadata.slug}`}
      className="group overflow-hidden rounded-2xl border border-black/10 bg-white/80 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-white/10 dark:bg-zinc-900/80"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-zinc-200/70 dark:bg-zinc-800/70">
        {album.thumbnailSrc ? (
          <Image
            src={album.thumbnailSrc}
            alt={metadata.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1280px) 33vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            placeholder="blur"
            blurDataURL={getBlurDataUrl()}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-zinc-600 dark:text-zinc-400">
            {dict.photography.noThumbnail}
          </div>
        )}
      </div>

      <div className="space-y-3 p-5">
        <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          {metadata.title}
        </h2>
        <p className="line-clamp-2 text-sm text-zinc-600 dark:text-zinc-300">
          {metadata.description}
        </p>

        <div className="space-y-1 text-sm text-zinc-500 dark:text-zinc-400">
          <p>{metadata.location || dict.photography.unknownLocation}</p>
          <p>{formatDate(metadata.date, locale, dict.photography.unknownDate)}</p>
          <p>{album.imageCount} {imageLabel}</p>
        </div>
      </div>
    </Link>
  );
}
