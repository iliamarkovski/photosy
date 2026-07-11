import { formatDate } from "@/lib/format";
import { getDictionary, type Locale } from "@/lib/i18n";
import type { Album } from "@/types/photography";

type AlbumHeaderProps = {
  album: Album;
  locale: Locale;
};

export function AlbumHeader({ album, locale }: AlbumHeaderProps) {
  const { metadata } = album;
  const dict = getDictionary(locale);

  return (
    <header className="space-y-5">
      <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 md:text-5xl dark:text-zinc-100">
        {metadata.title}
      </h1>
      <p className="max-w-3xl text-base leading-relaxed text-zinc-600 md:text-lg dark:text-zinc-300">
        {metadata.description}
      </p>
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        {formatDate(metadata.date, locale, dict.photography.unknownDate)}
      </p>
    </header>
  );
}
