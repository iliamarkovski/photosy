import Link from "next/link";

import type { Locale } from "@/lib/i18n";

type LocaleSwitcherProps = {
  locale: Locale;
  enHref: string;
  bgHref: string;
};

export function LocaleSwitcher({ locale, enHref, bgHref }: LocaleSwitcherProps) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/70 p-1 text-xs dark:border-white/15 dark:bg-zinc-900/70">
      <Link
        href={enHref}
        className={`rounded-full px-3 py-1 transition-colors ${
          locale === "en"
            ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
            : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
        }`}
      >
        EN
      </Link>
      <Link
        href={bgHref}
        className={`rounded-full px-3 py-1 transition-colors ${
          locale === "bg"
            ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
            : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
        }`}
      >
        BG
      </Link>
    </div>
  );
}
