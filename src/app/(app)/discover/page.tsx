import type { Metadata } from "next";
import { PagePlaceholder } from "@/components";

export const metadata: Metadata = { title: "Discover | Speek" };

// Ruta reservada: Diana la construye en feature/discover
export default function DiscoverPage() {
  return <PagePlaceholder title="Discover" owner="Diana" branch="feature/discover" />;
}
