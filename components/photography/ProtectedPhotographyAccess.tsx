"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { DownloadAlbumButton } from "@/components/photography/DownloadAlbumButton";
import { GalleryGrid } from "@/components/photography/GalleryGrid";
import { getDictionary, type Locale } from "@/lib/i18n";

type ProtectedAlbum = {
  slug: string;
  title: string;
  description: string;
  images: string[];
  password: string;
};

type ProtectedPhotographyAccessProps = {
  locale: Locale;
  albums: ProtectedAlbum[];
};

export function ProtectedPhotographyAccess({ locale, albums }: ProtectedPhotographyAccessProps) {
  const dict = getDictionary(locale);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [activePassword, setActivePassword] = useState<string | null>(null);

  const matchedAlbums = useMemo(() => {
    if (!activePassword) {
      return [];
    }

    return albums.filter((album) => album.password === activePassword);
  }, [activePassword, albums]);

  if (albums.length === 0) {
    return (
      <section className="rounded-2xl border border-dashed border-black/20 bg-white/60 p-12 text-center text-zinc-500 dark:border-white/20 dark:bg-zinc-900/60 dark:text-zinc-400">
        {dict.photography.protectedNoAlbums}
      </section>
    );
  }

  return (
    <section className="space-y-8">
      <form
        className="rounded-2xl border border-black/10 bg-white/80 p-5 shadow-sm dark:border-white/10 dark:bg-zinc-900/80"
        onSubmit={(event) => {
          event.preventDefault();

          const trimmed = password.trim();
          if (!trimmed) {
            setError(dict.photography.wrongPassword);
            setActivePassword(null);
            return;
          }

          const hasMatch = albums.some((album) => album.password === trimmed);

          if (!hasMatch) {
            setError(dict.photography.protectedNoMatches);
            setActivePassword(null);
            return;
          }

          setError(null);
          setActivePassword(trimmed);
        }}
      >
        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
            {dict.photography.passwordLabel}
          </span>
          <input
            type="password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              if (error) {
                setError(null);
              }
            }}
            placeholder={dict.photography.passwordPlaceholder}
            className="rounded-xl border border-black/15 bg-white px-3 py-2 text-sm text-zinc-900 outline-none transition focus:border-zinc-400 dark:border-white/20 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-500"
          />
        </label>

        {error ? <p className="mt-3 text-sm text-red-600 dark:text-red-400">{error}</p> : null}

        <button
          type="submit"
          className="mt-4 inline-flex rounded-full border border-black/10 bg-white/70 px-5 py-2 text-sm font-medium transition-colors hover:bg-white dark:border-white/10 dark:bg-zinc-900/70 dark:hover:bg-zinc-900"
        >
          {dict.photography.unlockButton}
        </button>
      </form>

      {matchedAlbums.map((album) => (
        <article
          key={album.slug}
          className="space-y-6 rounded-2xl border border-black/10 bg-white/80 p-6 shadow-sm dark:border-white/10 dark:bg-zinc-900/80"
        >
          <header className="space-y-3">
            <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              {album.title}
            </h2>
            <p className="text-zinc-600 dark:text-zinc-300">{album.description}</p>
          </header>

          <GalleryGrid albumTitle={album.title} images={album.images} locale={locale} />

          <div className="flex flex-wrap items-center gap-3 border-t border-black/10 pt-6 dark:border-white/10">
            <DownloadAlbumButton albumTitle={album.title} images={album.images} locale={locale} />
            <Link
              href={`/${locale}/photography/${album.slug}`}
              className="inline-flex rounded-full border border-black/10 bg-white/70 px-5 py-2 text-sm font-medium transition-colors hover:bg-white dark:border-white/10 dark:bg-zinc-900/70 dark:hover:bg-zinc-900"
            >
              {dict.photography.openAlbumPage}
            </Link>
          </div>
        </article>
      ))}
    </section>
  );
}
