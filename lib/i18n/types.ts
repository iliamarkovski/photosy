export type NavDictionary = {
  home: string;
  albums: string;
  protectedAlbums: string;
};

export type HomeDictionary = {
  tagline: string;
  cta: string;
};

export type AlbumsDictionary = {
  title: string;
  description: string;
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
  backToAlbums: string;
  downloadAll: string;
  downloading: string;
  downloadFailed: string;
  protectedPageTitle: string;
  protectedPageDescription: string;
  protectedNoMatches: string;
  protectedNoAlbums: string;
  passwordLabel: string;
  passwordPlaceholder: string;
  unlockButton: string;
  wrongPassword: string;
  openAlbumPage: string;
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

export type MetadataDictionary = {
  siteDescription: string;
  albumsDescription: string;
  albumNotFoundDescription: string;
};

export type Dictionary = {
  languageName: string;
  nav: NavDictionary;
  home: HomeDictionary;
  albums: AlbumsDictionary;
  metadata: MetadataDictionary;
};
