export const supportedLocales = ["en", "bg"] as const;

export type Locale = (typeof supportedLocales)[number];

export const defaultLocale: Locale = "en";

type Dictionary = {
  languageName: string;
  nav: {
    home: string;
    photography: string;
  };
  home: {
    tagline: string;
    cta: string;
  };
  photography: {
    title: string;
    description: string;
    featuredSingular: string;
    featuredPlural: string;
    emptyAlbums: string;
    filterByTitle: string;
    searchPlaceholder: string;
    sort: string;
    sortDateDesc: string;
    sortDateAsc: string;
    sortNameAsc: string;
    sortNameDesc: string;
    noFilterResults: string;
    previousAlbum: string;
    nextAlbum: string;
    albumNotFound: string;
    albumNotFoundDescription: string;
    backToPhotography: string;
    downloadAll: string;
    downloading: string;
    downloadFailed: string;
    emptyAlbum: string;
    noThumbnail: string;
    unknownLocation: string;
    unknownDate: string;
    unknownValue: string;
    imagesLabel: string;
    imageSingular: string;
    imagePlural: string;
    locationLabel: string;
    cameraLabel: string;
    lensLabel: string;
  };
  metadata: {
    siteDescription: string;
    photographyDescription: string;
    albumNotFoundDescription: string;
  };
};

const dictionaries: Record<Locale, Dictionary> = {
  en: {
    languageName: "English",
    nav: {
      home: "Home",
      photography: "Photography",
    },
    home: {
      tagline: "Static, filesystem-driven portfolio galleries.",
      cta: "View photography",
    },
    photography: {
      title: "Photography",
      description:
        "Albums are generated at build time by reading folders in public/content/photography. Add a new folder with images and metadata.json, then run next build.",
      featuredSingular: "featured album",
      featuredPlural: "featured albums",
      emptyAlbums:
        "No albums found. Create folders in content/photography to generate this page.",
      filterByTitle: "Filter by title",
      searchPlaceholder: "Search album title",
      sort: "Sort",
      sortDateDesc: "Date (Newest first)",
      sortDateAsc: "Date (Oldest first)",
      sortNameAsc: "Name (A-Z)",
      sortNameDesc: "Name (Z-A)",
      noFilterResults: "No albums match your filter.",
      previousAlbum: "Previous album",
      nextAlbum: "Next album",
      albumNotFound: "Album not found",
      albumNotFoundDescription: "This album does not exist or has not been generated yet.",
      backToPhotography: "Back to photography",
      downloadAll: "Download all",
      downloading: "Preparing ZIP...",
      downloadFailed: "Unable to generate ZIP for this album.",
      emptyAlbum: "This album is empty. Add image files to the folder and rebuild.",
      noThumbnail: "No thumbnail available",
      unknownLocation: "Unknown location",
      unknownDate: "Unknown date",
      unknownValue: "Unknown",
      imagesLabel: "Images",
      imageSingular: "image",
      imagePlural: "images",
      locationLabel: "Location",
      cameraLabel: "Camera",
      lensLabel: "Lens",
    },
    metadata: {
      siteDescription: "A static photography portfolio built with Next.js App Router.",
      photographyDescription: "Static photography portfolio generated from filesystem albums.",
      albumNotFoundDescription: "The requested album was not found.",
    },
  },
  bg: {
    languageName: "Български",
    nav: {
      home: "Начало",
      photography: "Фотография",
    },
    home: {
      tagline: "Статични портфолио галерии, генерирани от файловата система.",
      cta: "Виж фотографиите",
    },
    photography: {
      title: "Фотография",
      description:
        "Албумите се генерират при build чрез прочитане на папките в public/content/photography. Добавете нова папка със снимки и metadata.json, след което стартирайте next build.",
      featuredSingular: "акцентиран албум",
      featuredPlural: "акцентирани албума",
      emptyAlbums:
        "Няма намерени албуми. Създайте папки в content/photography, за да се генерира тази страница.",
      filterByTitle: "Филтър по заглавие",
      searchPlaceholder: "Търсене по заглавие на албум",
      sort: "Сортиране",
      sortDateDesc: "Дата (Най-нови първо)",
      sortDateAsc: "Дата (Най-стари първо)",
      sortNameAsc: "Име (А-Я)",
      sortNameDesc: "Име (Я-А)",
      noFilterResults: "Няма албуми, които отговарят на филтъра.",
      previousAlbum: "Предишен албум",
      nextAlbum: "Следващ албум",
      albumNotFound: "Албумът не е намерен",
      albumNotFoundDescription: "Този албум не съществува или все още не е генериран.",
      backToPhotography: "Обратно към фотография",
      downloadAll: "Изтегли всички",
      downloading: "Подготвяне на ZIP...",
      downloadFailed: "Неуспешно генериране на ZIP за този албум.",
      emptyAlbum: "Този албум е празен. Добавете снимки в папката и стартирайте отново build.",
      noThumbnail: "Няма налична миниатюра",
      unknownLocation: "Неизвестна локация",
      unknownDate: "Неизвестна дата",
      unknownValue: "Неизвестно",
      imagesLabel: "Снимки",
      imageSingular: "снимка",
      imagePlural: "снимки",
      locationLabel: "Локация",
      cameraLabel: "Камера",
      lensLabel: "Обектив",
    },
    metadata: {
      siteDescription: "Статично фотографско портфолио, създадено с Next.js App Router.",
      photographyDescription: "Статично фотографско портфолио, генерирано от файловата система.",
      albumNotFoundDescription: "Търсеният албум не беше намерен.",
    },
  },
};

export function isLocale(value: string): value is Locale {
  return supportedLocales.includes(value as Locale);
}

export function resolveLocale(value: string): Locale {
  return isLocale(value) ? value : defaultLocale;
}

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
