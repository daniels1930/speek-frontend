import type { Metadata } from "next";
import { PagePlaceholder } from "@/components";

export const metadata: Metadata = { title: "Post detail | Speek" };

// Ruta reservada: Diana la construye en feature/post-detail
export default function PostDetailPage() {
  return <PagePlaceholder title="Post detail" owner="Diana" branch="feature/post-detail" />;
}
