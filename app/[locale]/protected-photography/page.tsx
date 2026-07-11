import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { Breadcrumbs } from "@/components/photography/Breadcrumbs";
import { ProtectedPhotographyAccess } from "@/components/photography/ProtectedPhotographyAccess";
import { getDictionary, isLocale, supportedLocales, type Locale } from "@/lib/i18n";
import { getAllAlbumsByLocale } from "@/lib/photography";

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
    title: dict.nav.protectedPhotography,
    description: dict.photography.protectedPageDescription,
  };
}

export default async function ProtectedPhotographyPage({ params }: PageProps) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const typedLocale = locale as Locale;
  const dict = getDictionary(typedLocale);
  const albums = await getAllAlbumsByLocale(typedLocale);
  const protectedAlbums = albums
    .filter((album) => typeof album.metadata.password === "string" && album.metadata.password.length > 0)
    .map((album) => ({
      slug: album.metadata.slug,
      title: album.metadata.title,
      description: album.metadata.description,
      images: album.images,
      password: album.metadata.password as string,
    }));

  return (
    <main className="mx-auto w-full max-w-[1700px] space-y-10 px-5 py-12 md:px-10 md:py-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Breadcrumbs
          items={[
            { href: `/${typedLocale}`, label: dict.nav.home },
            { href: `/${typedLocale}/photography`, label: dict.nav.photography },
            { label: dict.nav.protectedPhotography },
          ]}
        />
        <LocaleSwitcher
          locale={typedLocale}
          enHref="/en/protected-photography"
          bgHref="/bg/protected-photography"
        />
      </div>

      <section className="space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 md:text-5xl dark:text-zinc-100">
          {dict.photography.protectedPageTitle}
        </h1>
        <p className="max-w-3xl text-base text-zinc-600 md:text-lg dark:text-zinc-300">
          {dict.photography.protectedPageDescription}
        </p>
      </section>

      <ProtectedPhotographyAccess locale={typedLocale} albums={protectedAlbums} />
    </main>
  );
}
