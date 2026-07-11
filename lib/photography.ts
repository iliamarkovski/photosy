import "server-only";

import type { Dirent } from "node:fs";
import { promises as fs } from "node:fs";
import path from "node:path";

import type { Album, AlbumMetadata } from "@/types/photography";

const SOURCE_PHOTOGRAPHY_ROOT = path.join(
  process.cwd(),
  "content",
  "photography",
);

const PUBLIC_PHOTOGRAPHY_ROOT = path.join(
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

let sourceRootCache: string | null = null;
let sourceRootPromise: Promise<string> | null = null;

async function pathExists(targetPath: string): Promise<boolean> {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

async function ensurePublicImageRoot(): Promise<string> {
  const isProduction = process.env.NODE_ENV === "production";

  if (!isProduction) {
    sourceRootCache = null;
  }

  if (sourceRootCache) {
    return sourceRootCache;
  }

  if (sourceRootPromise) {
    return sourceRootPromise;
  }

  sourceRootPromise = (async () => {
    const sourceExists = await pathExists(SOURCE_PHOTOGRAPHY_ROOT);

    if (sourceExists) {
      await fs.mkdir(path.dirname(PUBLIC_PHOTOGRAPHY_ROOT), { recursive: true });
      await fs.mkdir(PUBLIC_PHOTOGRAPHY_ROOT, { recursive: true });
      await fs.cp(SOURCE_PHOTOGRAPHY_ROOT, PUBLIC_PHOTOGRAPHY_ROOT, {
        recursive: true,
        force: true,
      });

      sourceRootCache = PUBLIC_PHOTOGRAPHY_ROOT;
      return sourceRootCache;
    }

    sourceRootCache = PUBLIC_PHOTOGRAPHY_ROOT;
    return sourceRootCache;
  })();

  try {
    const resolved = await sourceRootPromise;
    return resolved;
  } finally {
    sourceRootPromise = null;
  }
}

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
    slug: folderName,
    description: DEFAULT_DESCRIPTION,
    date: "",
    location: "",
    camera: "",
    lens: "",
    thumbnail: "",
    featured: false,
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

  return {
    title: normalizeString(raw.title, fallback.title),
    slug: normalizeString(raw.slug, fallback.slug),
    description: normalizeString(raw.description, fallback.description),
    date: normalizeString(raw.date),
    location: normalizeString(raw.location),
    camera: normalizeString(raw.camera),
    lens: normalizeString(raw.lens),
    thumbnail: thumbnailExists ? thumbnail : "",
    featured: typeof raw.featured === "boolean" ? raw.featured : false,
    tags: normalizeStringArray(raw.tags),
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
  const resolvedRoot = await ensurePublicImageRoot();
  let entries: Dirent[] = [];

  try {
    entries = await fs.readdir(resolvedRoot, { withFileTypes: true });
  } catch {
    return [];
  }

  const folderNames = entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);

  const albums = await Promise.all(
    folderNames.map((folderName) => readAlbumFolder(resolvedRoot, folderName)),
  );

  return sortByDateDescending(albums.filter((album): album is Album => album !== null));
}

export async function getAlbum(slug: string): Promise<Album | null> {
  const albums = await getAllAlbums();
  return albums.find((album) => album.metadata.slug === slug) ?? null;
}

export async function getAlbumImages(slug: string): Promise<string[]> {
  const album = await getAlbum(slug);
  return album?.images ?? [];
}

export async function getFeaturedAlbums(): Promise<Album[]> {
  const albums = await getAllAlbums();
  return albums.filter((album) => album.metadata.featured);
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
