import type { Metadata } from "next";
import { PagePlaceholder } from "@/components";

export const metadata: Metadata = { title: "Home | Speek" };

// Ruta reservada: Paula la construye en feature/landing-home
export default function HomePage() {
  return <PagePlaceholder title="Home" owner="Paula" branch="feature/landing-home" />;
}
