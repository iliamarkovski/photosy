import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { AlbumsExplorer } from "@/components/photography/AlbumsExplorer";
import { Breadcrumbs } from "@/components/photography/Breadcrumbs";
import { getDictionary, isLocale, supportedLocales, type Locale } from "@/lib/i18n";
import { getAllAlbumsByLocale } from "@/lib/album";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export const dynamic = "force-static";

export function generateStaticParams() {
  return supportedLocales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;

  if (!isLocale(locale)) {
    return {};
  }

  const dict = getDictionary(locale);

  return {
    title: dict.albums.title,
    description: dict.metadata.albumsDescription,
    openGraph: {
      title: dict.albums.title,
      description: dict.metadata.albumsDescription,
      type: "website",
    },
  };
}

export default async function LocalizedAlbumsPage({ params }: PageProps) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const typedLocale = locale as Locale;
  const dict = getDictionary(typedLocale);
  const albums = await getAllAlbumsByLocale(typedLocale);
  const publicAlbums = albums.filter((album) => !album.metadata.password);

  return (
    <main className="mx-auto w-full max-w-[1700px] space-y-12 px-5 py-12 md:px-10 md:py-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Breadcrumbs
          items={[
            { href: `/${typedLocale}`, label: dict.nav.home },
            { label: dict.nav.albums },
          ]}
        />
        <LocaleSwitcher locale={typedLocale} enHref="/en/albums" bgHref="/bg/albums" />
      </div>

      <section className="space-y-4">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 md:text-5xl dark:text-zinc-100">
          {dict.albums.title}
        </h1>
        <p className="max-w-3xl text-base text-zinc-600 md:text-lg dark:text-zinc-300">
          {dict.albums.description}
        </p>
        <Link
          href={`/${typedLocale}/protected-album`}
          className="inline-flex rounded-full border border-black/10 bg-white/70 px-5 py-2 text-sm font-medium transition-colors hover:bg-white dark:border-white/10 dark:bg-zinc-900/70 dark:hover:bg-zinc-900"
        >
          {dict.nav.protectedAlbums}
        </Link>
      </section>

      {publicAlbums.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-black/20 bg-white/60 p-12 text-center text-zinc-500 dark:border-white/20 dark:bg-zinc-900/60 dark:text-zinc-400">
          {dict.albums.emptyAlbums}
        </section>
      ) : (
        <AlbumsExplorer albums={publicAlbums} locale={typedLocale} />
      )}
    </main>
  );
}
