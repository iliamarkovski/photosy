export interface AlbumMetadata {
  title: string;
  slug: string;
  description: string;
  date: string;
  location: string;
  camera: string;
  lens: string;
  thumbnail: string;
  featured: boolean;
  tags: string[];
}

export interface Album {
  metadata: AlbumMetadata;
  images: string[];
  thumbnailSrc: string | null;
  imageCount: number;
  folderName: string;
}
