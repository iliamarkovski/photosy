import { redirect } from "next/navigation";

export default function LegacyAlbumNotFound() {
  redirect("/en/photography");
}
