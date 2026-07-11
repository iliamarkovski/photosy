import type { Locale } from "@/lib/i18n";

export function formatDate(dateValue: string, locale: Locale, unknownDateText: string): string {
  if (!dateValue) {
    return unknownDateText;
  }

  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) {
    return dateValue;
  }

  return new Intl.DateTimeFormat(locale === "bg" ? "bg-BG" : "en", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(parsed);
}

export function buildShimmer(width: number, height: number): string {
  return `<svg width="${width}" height="${height}" version="1.1" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g"><stop stop-color="#e5e7eb" offset="20%" /><stop stop-color="#f3f4f6" offset="50%" /><stop stop-color="#e5e7eb" offset="70%" /></linearGradient></defs><rect width="${width}" height="${height}" fill="#e5e7eb" /><rect id="r" width="${width}" height="${height}" fill="url(#g)" /><animate xlink:href="#r" attributeName="x" from="-${width}" to="${width}" dur="1s" repeatCount="indefinite"  /></svg>`;
}

export function toBase64(value: string): string {
  return Buffer.from(value).toString("base64");
}

export function getBlurDataUrl(width = 1200, height = 800): string {
  return `data:image/svg+xml;base64,${toBase64(buildShimmer(width, height))}`;
}
