import { redirect } from "next/navigation";

import { getAllAlbums } from "@/lib/photography";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamic = "force-static";

export async function generateStaticParams() {
  const albums = await getAllAlbums();
  return albums
    .filter((album) => !album.metadata.password)
    .map((album) => ({ slug: album.metadata.slug }));
}

export default async function LegacyAlbumPage({ params }: PageProps) {
  const { slug } = await params;
  redirect(`/en/photography/${slug}`);
}
