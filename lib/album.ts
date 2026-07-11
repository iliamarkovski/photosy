import "server-only";

import type { Dirent } from "node:fs";
import { promises as fs } from "node:fs";
import path from "node:path";

import type { Locale } from "@/lib/i18n";
import type { Album, AlbumMetadata } from "@/types/photography";

const PHOTOGRAPHY_ROOT = path.join(
  process.cwd(),
  "public",
  "content",
  "photography",
);

const IMAGE_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".avif",
  ".gif",
]);

const DEFAULT_DESCRIPTION = "A curated selection of photographs.";

function isImageFile(fileName: string): boolean {
  return IMAGE_EXTENSIONS.has(path.extname(fileName).toLowerCase());
}

function toPublicImagePath(slug: string, fileName: string): string {
  return `/content/photography/${slug}/${fileName}`;
}

function toReadableTitle(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function normalizeString(value: unknown, fallback = ""): string {
  if (typeof value !== "string") {
    return fallback;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : fallback;
}

function normalizeOptionalString(value: unknown): string | undefined {
  const normalized = normalizeString(value);
  return normalized.length > 0 ? normalized : undefined;
}

function parseLocalizedString(
  value: unknown,
  fallback: string,
): { en: string; bg?: string } {
  if (typeof value === "string") {
    return {
      en: normalizeString(value, fallback),
      bg: undefined,
    };
  }

  if (value && typeof value === "object") {
    const raw = value as Record<string, unknown>;

    return {
      en: normalizeString(raw.en, fallback),
      bg: normalizeOptionalString(raw.bg),
    };
  }

  return {
    en: fallback,
    bg: undefined,
  };
}

function normalizeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => normalizeString(item))
    .filter((item) => item.length > 0);
}

function createFallbackMetadata(folderName: string): AlbumMetadata {
  return {
    title: toReadableTitle(folderName),
    titleBg: undefined,
    slug: folderName,
    description: DEFAULT_DESCRIPTION,
    descriptionBg: undefined,
    date: "",
    location: "",
    locationBg: undefined,
    camera: "",
    cameraBg: undefined,
    lens: "",
    lensBg: undefined,
    thumbnail: "",
    password: undefined,
    tags: [],
  };
}

function parseMetadata(
  rawValue: unknown,
  folderName: string,
  availableFiles: string[],
): AlbumMetadata {
  const fallback = createFallbackMetadata(folderName);

  if (!rawValue || typeof rawValue !== "object") {
    return fallback;
  }

  const raw = rawValue as Record<string, unknown>;
  const thumbnail = normalizeString(raw.thumbnail);
  const thumbnailExists = thumbnail
    ? availableFiles.includes(thumbnail)
    : false;
  const titleValue = parseLocalizedString(raw.title, fallback.title);
  const descriptionValue = parseLocalizedString(raw.description, fallback.description);
  const locationValue = parseLocalizedString(raw.location, fallback.location);
  const cameraValue = parseLocalizedString(raw.camera, fallback.camera);
  const lensValue = parseLocalizedString(raw.lens, fallback.lens);

  return {
    title: titleValue.en,
    titleBg: titleValue.bg,
    slug: normalizeString(raw.slug, fallback.slug),
    description: descriptionValue.en,
    descriptionBg: descriptionValue.bg,
    date: normalizeString(raw.date),
    location: locationValue.en,
    locationBg: locationValue.bg,
    camera: cameraValue.en,
    cameraBg: cameraValue.bg,
    lens: lensValue.en,
    lensBg: lensValue.bg,
    thumbnail: thumbnailExists ? thumbnail : "",
    password: normalizeOptionalString(raw.password),
    tags: normalizeStringArray(raw.tags),
  };
}

function localizeMetadata(metadata: AlbumMetadata, locale: Locale): AlbumMetadata {
  if (locale !== "bg") {
    return metadata;
  }

  return {
    ...metadata,
    title: metadata.titleBg ?? metadata.title,
    description: metadata.descriptionBg ?? metadata.description,
    location: metadata.locationBg ?? metadata.location,
    camera: metadata.cameraBg ?? metadata.camera,
    lens: metadata.lensBg ?? metadata.lens,
  };
}

function localizeAlbum(album: Album, locale: Locale): Album {
  return {
    ...album,
    metadata: localizeMetadata(album.metadata, locale),
  };
}

async function readAlbumFolder(rootPath: string, folderName: string): Promise<Album | null> {
  const albumPath = path.join(rootPath, folderName);

  let fileNames: string[] = [];
  try {
    fileNames = await fs.readdir(albumPath);
  } catch {
    return null;
  }

  const imageFiles = fileNames.filter(isImageFile).sort((a, b) =>
    a.localeCompare(b),
  );

  let metadata = createFallbackMetadata(folderName);
  const metadataPath = path.join(albumPath, "metadata.json");

  try {
    const metadataContent = await fs.readFile(metadataPath, "utf8");
    const metadataValue: unknown = JSON.parse(metadataContent);
    metadata = parseMetadata(metadataValue, folderName, fileNames);
  } catch {
    metadata = createFallbackMetadata(folderName);
  }

  const slug = metadata.slug || folderName;
  const preferredThumbnail = metadata.thumbnail;
  const fallbackThumbnail = imageFiles.includes("cover.jpg")
    ? "cover.jpg"
    : imageFiles[0];
  const thumbnailFile = preferredThumbnail || fallbackThumbnail;

  const galleryImages = imageFiles;
  const thumbnailSrc = thumbnailFile
    ? toPublicImagePath(folderName, thumbnailFile)
    : null;

  return {
    metadata: {
      ...metadata,
      slug,
      thumbnail: thumbnailFile ?? "",
    },
    images: galleryImages.map((fileName) => toPublicImagePath(folderName, fileName)),
    thumbnailSrc,
    imageCount: imageFiles.length,
    folderName,
  };
}

function sortByDateDescending(albums: Album[]): Album[] {
  return [...albums].sort((left, right) => {
    const leftDate = left.metadata.date ? Date.parse(left.metadata.date) : 0;
    const rightDate = right.metadata.date ? Date.parse(right.metadata.date) : 0;

    if (leftDate !== rightDate) {
      return rightDate - leftDate;
    }

    return left.metadata.title.localeCompare(right.metadata.title);
  });
}

export async function getAllAlbums(): Promise<Album[]> {
  let entries: Dirent[] = [];

  try {
    entries = await fs.readdir(PHOTOGRAPHY_ROOT, { withFileTypes: true });
  } catch {
    return [];
  }

  const folderNames = entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);

  const albums = await Promise.all(
    folderNames.map((folderName) => readAlbumFolder(PHOTOGRAPHY_ROOT, folderName)),
  );

  return sortByDateDescending(albums.filter((album): album is Album => album !== null));
}

export async function getAlbum(slug: string): Promise<Album | null> {
  const albums = await getAllAlbums();
  return albums.find((album) => album.metadata.slug === slug) ?? null;
}

export async function getAllAlbumsByLocale(locale: Locale): Promise<Album[]> {
  const albums = await getAllAlbums();
  return albums.map((album) => localizeAlbum(album, locale));
}

export async function getAlbumByLocale(locale: Locale, slug: string): Promise<Album | null> {
  const album = await getAlbum(slug);
  return album ? localizeAlbum(album, locale) : null;
}

export async function getAlbumImages(slug: string): Promise<string[]> {
  const album = await getAlbum(slug);
  return album?.images ?? [];
}

export async function getAdjacentAlbums(slug: string): Promise<{
  previous: Album | null;
  next: Album | null;
}> {
  const albums = await getAllAlbums();
  const currentIndex = albums.findIndex((album) => album.metadata.slug === slug);

  if (currentIndex < 0) {
    return { previous: null, next: null };
  }

  return {
    previous: currentIndex > 0 ? albums[currentIndex - 1] : null,
    next: currentIndex < albums.length - 1 ? albums[currentIndex + 1] : null,
  };
}
