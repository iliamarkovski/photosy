import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { AlbumHeader } from "@/components/photography/AlbumHeader";
import { Breadcrumbs } from "@/components/photography/Breadcrumbs";
import { DownloadAlbumButton } from "@/components/photography/DownloadAlbumButton";
import { GalleryGrid } from "@/components/photography/GalleryGrid";
import { Metadata as AlbumMetadataDetails } from "@/components/photography/Metadata";
import { getDictionary, isLocale, supportedLocales, type Locale } from "@/lib/i18n";
import { getAlbumByLocale, getAllAlbums } from "@/lib/photography";

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export const dynamic = "force-static";

export async function generateStaticParams() {
  const albums = await getAllAlbums();
  const publicAlbums = albums.filter((album) => !album.metadata.password);

  return supportedLocales.flatMap((locale) =>
    publicAlbums.map((album) => ({ locale, slug: album.metadata.slug })),
  );
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const typedLocale = isLocale(locale) ? locale : null;
  const dict = getDictionary(typedLocale ?? "en");
  const album = await getAlbumByLocale(typedLocale ?? "en", slug);

  if (!album || album.metadata.password) {
    return {
      title: dict.photography.albumNotFound,
      description: dict.metadata.albumNotFoundDescription,
    };
  }

  const ogImage = album.thumbnailSrc;

  return {
    title: album.metadata.title,
    description: album.metadata.description,
    openGraph: {
      title: album.metadata.title,
      description: album.metadata.description,
      type: "article",
      images: ogImage
        ? [
            {
              url: ogImage,
              alt: album.metadata.title,
            },
          ]
        : undefined,
    },
  };
}

export default async function LocalizedAlbumPage({ params }: PageProps) {
  const { locale, slug } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const typedLocale = locale as Locale;
  const dict = getDictionary(typedLocale);
  const album = await getAlbumByLocale(typedLocale, slug);

  if (!album || album.metadata.password) {
    notFound();
  }

  return (
    <main className="mx-auto w-full max-w-[1700px] space-y-10 px-5 py-12 md:px-10 md:py-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Breadcrumbs
          items={[
            { href: `/${typedLocale}`, label: dict.nav.home },
            { href: `/${typedLocale}/photography`, label: dict.nav.photography },
            { label: album.metadata.title },
          ]}
        />
        <LocaleSwitcher
          locale={typedLocale}
          enHref={`/en/photography/${album.metadata.slug}`}
          bgHref={`/bg/photography/${album.metadata.slug}`}
        />
      </div>

      <AlbumHeader album={album} locale={typedLocale} />
      <AlbumMetadataDetails metadata={album.metadata} imageCount={album.imageCount} locale={typedLocale} />

      <GalleryGrid albumTitle={album.metadata.title} images={album.images} locale={typedLocale} />

      <div className="flex flex-wrap items-center gap-3 border-t border-black/10 pt-8 dark:border-white/10">
        <DownloadAlbumButton albumTitle={album.metadata.title} images={album.images} locale={typedLocale} />
        <Link
          href={`/${typedLocale}/photography`}
          className="inline-flex rounded-full border border-black/10 bg-white/70 px-5 py-2 text-sm font-medium transition-colors hover:bg-white dark:border-white/10 dark:bg-zinc-900/70 dark:hover:bg-zinc-900"
        >
          {dict.photography.backToPhotography}
        </Link>
      </div>
    </main>
  );
}
