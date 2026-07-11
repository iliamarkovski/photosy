import { promises as fs } from "node:fs";
import path from "node:path";

const ROOT = path.join(process.cwd(), "public", "content", "photography");
const IMAGE_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".avif",
  ".gif",
]);

function isImageFile(fileName) {
  return IMAGE_EXTENSIONS.has(path.extname(fileName).toLowerCase());
}

function toRel(targetPath) {
  return path.relative(process.cwd(), targetPath) || ".";
}

function isValidLocalizedString(value) {
  if (typeof value === "string") {
    return value.trim().length > 0;
  }

  if (!value || typeof value !== "object") {
    return false;
  }

  const localized = value;
  const enValid = typeof localized.en === "string" && localized.en.trim().length > 0;

  if (!enValid) {
    return false;
  }

  if (Object.prototype.hasOwnProperty.call(localized, "bg")) {
    return typeof localized.bg === "string" && localized.bg.trim().length > 0;
  }

  return true;
}

async function fileExists(targetPath) {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

async function validateAlbum(albumPath, albumName) {
  const issues = [];

  let entries;
  try {
    entries = await fs.readdir(albumPath, { withFileTypes: true });
  } catch {
    issues.push(`Cannot read folder: ${toRel(albumPath)}`);
    return { albumName, issues };
  }

  const fileNames = entries.filter((entry) => entry.isFile()).map((entry) => entry.name);
  const imageFiles = fileNames.filter(isImageFile).sort((a, b) => a.localeCompare(b));
  const metadataPath = path.join(albumPath, "metadata.json");

  if (imageFiles.length === 0) {
    issues.push("Album has no supported image files (.jpg/.jpeg/.png/.webp/.avif/.gif)");
  }

  if (!(await fileExists(metadataPath))) {
    issues.push("Missing metadata.json");
    return { albumName, issues };
  }

  let metadata;
  try {
    metadata = JSON.parse(await fs.readFile(metadataPath, "utf8"));
  } catch {
    issues.push("metadata.json is not valid JSON");
    return { albumName, issues };
  }

  const requiredLocalizedFields = [
    "title",
    "description",
    "location",
    "camera",
    "lens",
  ];

  for (const field of requiredLocalizedFields) {
    if (!isValidLocalizedString(metadata[field])) {
      issues.push(`metadata.${field} must be a non-empty string or { en, bg? } object`);
    }
  }

  const requiredStringFields = [
    "date",
    "thumbnail",
  ];

  for (const field of requiredStringFields) {
    if (typeof metadata[field] !== "string" || metadata[field].trim() === "") {
      issues.push(`metadata.${field} is missing or empty`);
    }
  }

  if (
    Object.prototype.hasOwnProperty.call(metadata, "slug") &&
    (typeof metadata.slug !== "string" || metadata.slug.trim() === "")
  ) {
    issues.push("metadata.slug must be a non-empty string when provided");
  }

  if (
    Object.prototype.hasOwnProperty.call(metadata, "password") &&
    (typeof metadata.password !== "string" || metadata.password.trim() === "")
  ) {
    issues.push("metadata.password must be a non-empty string when provided");
  }

  if (!Array.isArray(metadata.tags)) {
    issues.push("metadata.tags must be an array of strings");
  } else if (metadata.tags.some((tag) => typeof tag !== "string" || tag.trim() === "")) {
    issues.push("metadata.tags must contain only non-empty strings");
  }

  if (typeof metadata.thumbnail === "string" && metadata.thumbnail.trim() !== "") {
    const thumb = metadata.thumbnail.trim();
    if (!fileNames.includes(thumb)) {
      issues.push(`metadata.thumbnail does not exist: ${thumb}`);
    } else if (!isImageFile(thumb)) {
      issues.push(`metadata.thumbnail is not a supported image extension: ${thumb}`);
    }
  }

  const unsupportedLikelyImages = fileNames.filter((name) => {
    const ext = path.extname(name).toLowerCase();
    if (IMAGE_EXTENSIONS.has(ext)) {
      return false;
    }

    return [".heic", ".heif", ".tif", ".tiff", ".bmp", ".raw"].includes(ext);
  });

  for (const fileName of unsupportedLikelyImages) {
    issues.push(`Unsupported image extension for Next pipeline: ${fileName}`);
  }

  return { albumName, issues };
}

async function main() {
  const rootExists = await fileExists(ROOT);

  if (!rootExists) {
    console.error(`Missing photography root: ${toRel(ROOT)}`);
    process.exit(1);
  }

  const entries = await fs.readdir(ROOT, { withFileTypes: true });
  const albumDirs = entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));

  if (albumDirs.length === 0) {
    console.error(`No album folders found in ${toRel(ROOT)}`);
    process.exit(1);
  }

  const reports = await Promise.all(
    albumDirs.map((album) => validateAlbum(path.join(ROOT, album), album)),
  );

  const hasIssues = reports.some((report) => report.issues.length > 0);

  for (const report of reports) {
    if (report.issues.length === 0) {
      console.log(`OK: ${report.albumName}`);
      continue;
    }

    console.log(`ISSUES: ${report.albumName}`);
    for (const issue of report.issues) {
      console.log(`  - ${issue}`);
    }
  }

  if (hasIssues) {
    process.exit(1);
  }

  console.log("All photography albums passed validation.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
