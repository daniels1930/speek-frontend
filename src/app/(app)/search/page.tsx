import type { Metadata } from "next";
import { PagePlaceholder } from "@/components";

export const metadata: Metadata = { title: "Search | Speek" };

// Ruta reservada: Diana la construye en feature/discover
export default function SearchPage() {
  return <PagePlaceholder title="Search" owner="Diana" branch="feature/discover" />;
}
