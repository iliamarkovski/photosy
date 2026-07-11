"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

import { defaultLocale, getDictionary, isLocale, type Locale } from "@/lib/i18n";

export default function LocalizedAlbumNotFound() {
  const params = useParams<{ locale?: string | string[] }>();
  const localeParam = params?.locale;
  const localeCandidate = Array.isArray(localeParam) ? localeParam[0] : localeParam ?? "";
  const typedLocale: Locale = isLocale(localeCandidate) ? localeCandidate : defaultLocale;
  const dict = getDictionary(typedLocale);

  return (
    <main className="mx-auto flex min-h-[65vh] w-full max-w-4xl flex-col items-center justify-center px-6 text-center">
      <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
        {dict.photography.albumNotFound}
      </h1>
      <p className="mt-3 text-zinc-600 dark:text-zinc-300">
        {dict.photography.albumNotFoundDescription}
      </p>
      <Link
        href={`/${typedLocale}/photography`}
        className="mt-6 rounded-full border border-black/10 px-5 py-2 text-sm font-medium transition-colors hover:bg-zinc-100 dark:border-white/15 dark:hover:bg-zinc-800"
      >
        {dict.photography.backToPhotography}
      </Link>
    </main>
  );
}
