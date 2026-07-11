"use client";

import { useState } from "react";
import JSZip from "jszip";

import { getDictionary, type Locale } from "@/lib/i18n";

type DownloadAlbumButtonProps = {
  albumTitle: string;
  images: string[];
  locale: Locale;
};

function sanitizeFolderName(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/(^-|-$)+/g, "") || "album";
}

function fileNameFromSrc(src: string, fallbackIndex: number): string {
  const fromPath = src.split("?")[0]?.split("/").pop();
  return fromPath && fromPath.length > 0 ? decodeURIComponent(fromPath) : `image-${fallbackIndex + 1}.jpg`;
}

export function DownloadAlbumButton({ albumTitle, images, locale }: DownloadAlbumButtonProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const dict = getDictionary(locale);

  const onDownload = async () => {
    if (isDownloading || images.length === 0) {
      return;
    }

    setIsDownloading(true);

    try {
      const zip = new JSZip();
      const folder = zip.folder(sanitizeFolderName(albumTitle));

      if (!folder) {
        throw new Error("Unable to create zip folder");
      }

      let addedCount = 0;

      for (let index = 0; index < images.length; index += 1) {
        const src = images[index];

        try {
          const response = await fetch(src);
          if (!response.ok) {
            continue;
          }

          const blob = await response.blob();
          const fileName = fileNameFromSrc(src, index);
          folder.file(fileName, blob);
          addedCount += 1;
        } catch {
          continue;
        }
      }

      if (addedCount === 0) {
        window.alert(dict.photography.downloadFailed);
        return;
      }

      const zipBlob = await zip.generateAsync({ type: "blob" });
      const objectUrl = URL.createObjectURL(zipBlob);

      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = `${sanitizeFolderName(albumTitle)}.zip`;
      anchor.click();

      URL.revokeObjectURL(objectUrl);
    } catch {
      window.alert(dict.photography.downloadFailed);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={onDownload}
      disabled={isDownloading || images.length === 0}
      className="inline-flex rounded-full border border-black/10 bg-white/70 px-5 py-2 text-sm font-medium transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-zinc-900/70 dark:hover:bg-zinc-900"
    >
      {isDownloading ? dict.photography.downloading : dict.photography.downloadAll}
    </button>
  );
}
