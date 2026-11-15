import type { Metadata } from "next";
import { PagePlaceholder } from "@/components";

export const metadata: Metadata = { title: "Create post | Speek" };

// Ruta reservada: Diana la construye en feature/create-post
export default function CreatePostPage() {
  return <PagePlaceholder title="Create post" owner="Diana" branch="feature/create-post" />;
}
