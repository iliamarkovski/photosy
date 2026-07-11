import { getDictionary, type Locale } from "@/lib/i18n";
import type { AlbumMetadata } from "@/types/photography";

type MetadataProps = {
  metadata: AlbumMetadata;
  imageCount: number;
  locale: Locale;
};

export function Metadata({ metadata, imageCount, locale }: MetadataProps) {
  const dict = getDictionary(locale);
  const items: Array<{ label: string; value: string }> = [
    { label: dict.photography.locationLabel, value: metadata.location || dict.photography.unknownValue },
    { label: dict.photography.cameraLabel, value: metadata.camera || dict.photography.unknownValue },
    { label: dict.photography.lensLabel, value: metadata.lens || dict.photography.unknownValue },
    { label: dict.photography.imagesLabel, value: String(imageCount) },
  ];

  return (
    <section className="rounded-2xl border border-black/10 bg-white/80 p-5 shadow-sm dark:border-white/10 dark:bg-zinc-900/80">
      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.label}>
            <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              {item.label}
            </dt>
            <dd className="mt-1 text-sm text-zinc-900 dark:text-zinc-200">{item.value}</dd>
          </div>
        ))}
      </dl>

      {metadata.tags.length > 0 ? (
        <ul className="mt-5 flex flex-wrap gap-2">
          {metadata.tags.map((tag) => (
            <li
              key={tag}
              className="rounded-full border border-black/10 bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700 dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-200"
            >
              {tag}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
