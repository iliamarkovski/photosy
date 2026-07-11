import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { getDictionary, isLocale, supportedLocales, type Locale } from "@/lib/i18n";

type PageProps = {
  params: Promise<{ locale: string }>;
};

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
    title: "Photosy",
    description: dict.metadata.siteDescription,
  };
}

export default async function LocalizedHomePage({ params }: PageProps) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const typedLocale = locale as Locale;
  const dict = getDictionary(typedLocale);

  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-6xl flex-col items-center justify-center px-6 text-center">
      <LocaleSwitcher locale={typedLocale} enHref="/en" bgHref="/bg" />
      <h1 className="mt-6 text-4xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
        Photosy
      </h1>
      <p className="mt-3 max-w-2xl text-zinc-600 dark:text-zinc-300">{dict.home.tagline}</p>
      <Link
        href={`/${typedLocale}/photography`}
        className="mt-8 rounded-full border border-black/10 px-6 py-2 text-sm font-medium transition-colors hover:bg-zinc-100 dark:border-white/15 dark:hover:bg-zinc-800"
      >
        {dict.home.cta}
      </Link>
    </main>
  );
}
