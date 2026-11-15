import type { Metadata } from "next";
import { PagePlaceholder } from "@/components";

export const metadata: Metadata = { title: "Settings | Speek" };

// Ruta reservada: Sofía la construye en feature/settings
export default function SettingsPage() {
  return <PagePlaceholder title="Settings" owner="Sofía" branch="feature/settings" />;
}
