"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { AlbumCard } from "@/components/photography/AlbumCard";
import { getDictionary, type Locale } from "@/lib/i18n";
import type { Album } from "@/types/photography";

type AlbumsExplorerProps = {
  albums: Album[];
  locale: Locale;
};

type SortMode = "date-desc" | "date-asc" | "name-asc" | "name-desc";

function parseSortMode(value: string | null): SortMode {
  if (value === "date-asc" || value === "name-asc" || value === "name-desc") {
    return value;
  }

  return "date-desc";
}

function sortAlbums(albums: Album[], mode: SortMode): Album[] {
  return [...albums].sort((left, right) => {
    if (mode === "name-asc" || mode === "name-desc") {
      const comparison = left.metadata.title.localeCompare(right.metadata.title);
      return mode === "name-asc" ? comparison : -comparison;
    }

    const leftDate = left.metadata.date ? Date.parse(left.metadata.date) : 0;
    const rightDate = right.metadata.date ? Date.parse(right.metadata.date) : 0;
    const dateComparison = leftDate - rightDate;

    if (dateComparison !== 0) {
      return mode === "date-asc" ? dateComparison : -dateComparison;
    }

    return left.metadata.title.localeCompare(right.metadata.title);
  });
}

export function AlbumsExplorer({ albums, locale }: AlbumsExplorerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const initialQuery = searchParams.get("q") ?? "";
  const initialSort = parseSortMode(searchParams.get("sort"));

  const [titleFilter, setTitleFilter] = useState(initialQuery);
  const [sortMode, setSortMode] = useState<SortMode>(initialSort);
  const dict = getDictionary(locale);

  const updateQueryParams = (nextFilter: string, nextSort: SortMode) => {
    const params = new URLSearchParams(searchParams.toString());

    const trimmed = nextFilter.trim();
    if (trimmed) {
      params.set("q", trimmed);
    } else {
      params.delete("q");
    }

    if (nextSort === "date-desc") {
      params.delete("sort");
    } else {
      params.set("sort", nextSort);
    }

    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  const filteredAlbums = useMemo(() => {
    const query = titleFilter.trim().toLowerCase();
    const visible = query
      ? albums.filter((album) => album.metadata.title.toLowerCase().includes(query))
      : albums;

    return sortAlbums(visible, sortMode);
  }, [albums, sortMode, titleFilter]);

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-black/10 bg-white/80 p-4 shadow-sm sm:flex-row sm:items-end sm:justify-between dark:border-white/10 dark:bg-zinc-900/80">
        <label className="flex w-full flex-col gap-2 sm:max-w-md">
          <span className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
            {dict.photography.filterByTitle}
          </span>
          <input
            type="text"
            value={titleFilter}
            onChange={(event) => {
              const nextFilter = event.target.value;
              setTitleFilter(nextFilter);
              updateQueryParams(nextFilter, sortMode);
            }}
            placeholder={dict.photography.searchPlaceholder}
            className="rounded-xl border border-black/15 bg-white px-3 py-2 text-sm text-zinc-900 outline-none transition focus:border-zinc-400 dark:border-white/20 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-500"
          />
        </label>

        <label className="flex flex-col gap-2 sm:w-56">
          <span className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
            {dict.photography.sort}
          </span>
          <select
            value={sortMode}
            onChange={(event) => {
              const nextSort = parseSortMode(event.target.value);
              setSortMode(nextSort);
              updateQueryParams(titleFilter, nextSort);
            }}
            className="rounded-xl border border-black/15 bg-white px-3 py-2 text-sm text-zinc-900 outline-none transition focus:border-zinc-400 dark:border-white/20 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-500"
          >
            <option value="date-desc">{dict.photography.sortDateDesc}</option>
            <option value="date-asc">{dict.photography.sortDateAsc}</option>
            <option value="name-asc">{dict.photography.sortNameAsc}</option>
            <option value="name-desc">{dict.photography.sortNameDesc}</option>
          </select>
        </label>
      </div>

      {filteredAlbums.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-black/20 bg-white/60 p-10 text-center text-sm text-zinc-500 dark:border-white/20 dark:bg-zinc-900/60 dark:text-zinc-400">
          {dict.photography.noFilterResults}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {filteredAlbums.map((album) => (
            <AlbumCard key={album.metadata.slug} album={album} locale={locale} />
          ))}
        </div>
      )}
    </section>
  );
}
