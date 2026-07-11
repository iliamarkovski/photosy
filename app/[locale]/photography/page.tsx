import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { AlbumsExplorer } from "@/components/photography/AlbumsExplorer";
import { Breadcrumbs } from "@/components/photography/Breadcrumbs";
import { getDictionary, isLocale, supportedLocales, type Locale } from "@/lib/i18n";
import { getAllAlbums, getFeaturedAlbums } from "@/lib/photography";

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
    title: dict.photography.title,
    description: dict.metadata.photographyDescription,
    openGraph: {
      title: dict.photography.title,
      description: dict.metadata.photographyDescription,
      type: "website",
    },
  };
}

export default async function LocalizedPhotographyPage({ params }: PageProps) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const typedLocale = locale as Locale;
  const dict = getDictionary(typedLocale);
  const [albums, featuredAlbums] = await Promise.all([getAllAlbums(), getFeaturedAlbums()]);

  return (
    <main className="mx-auto w-full max-w-[1700px] space-y-12 px-5 py-12 md:px-10 md:py-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Breadcrumbs
          items={[
            { href: `/${typedLocale}`, label: dict.nav.home },
            { label: dict.nav.photography },
          ]}
        />
        <LocaleSwitcher locale={typedLocale} enHref="/en/photography" bgHref="/bg/photography" />
      </div>

      <section className="space-y-4">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 md:text-5xl dark:text-zinc-100">
          {dict.photography.title}
        </h1>
        <p className="max-w-3xl text-base text-zinc-600 md:text-lg dark:text-zinc-300">
          {dict.photography.description}
        </p>
        {featuredAlbums.length > 0 ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {featuredAlbums.length} {featuredAlbums.length === 1 ? dict.photography.featuredSingular : dict.photography.featuredPlural}.
          </p>
        ) : null}
      </section>

      {albums.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-black/20 bg-white/60 p-12 text-center text-zinc-500 dark:border-white/20 dark:bg-zinc-900/60 dark:text-zinc-400">
          {dict.photography.emptyAlbums}
        </section>
      ) : (
        <AlbumsExplorer albums={albums} locale={typedLocale} />
      )}
    </main>
  );
}
