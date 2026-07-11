export interface AlbumMetadata {
  title: string;
  titleBg?: string;
  slug: string;
  description: string;
  descriptionBg?: string;
  date: string;
  location: string;
  locationBg?: string;
  camera: string;
  cameraBg?: string;
  lens: string;
  lensBg?: string;
  thumbnail: string;
  password?: string;
  tags: string[];
}

export interface Album {
  metadata: AlbumMetadata;
  images: string[];
  thumbnailSrc: string | null;
  imageCount: number;
  folderName: string;
}
