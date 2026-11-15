import type { Metadata } from "next";
import { PagePlaceholder } from "@/components";

export const metadata: Metadata = { title: "Saved posts | Speek" };

// Ruta reservada: Diana la construye en feature/saved-posts
export default function SavedPostsPage() {
  return <PagePlaceholder title="Saved posts" owner="Diana" branch="feature/saved-posts" />;
}
