import type { Metadata } from "next";
import { PagePlaceholder } from "@/components";

export const metadata: Metadata = { title: "Onboarding | Speek" };

// Ruta reservada: Paula la construye en feature/auth-pages
export default function OnboardingPage() {
  return <PagePlaceholder title="Onboarding" owner="Paula" branch="feature/auth-pages" />;
}
