import type { Metadata } from "next";
import { PagePlaceholder } from "@/components";

export const metadata: Metadata = { title: "Reset password | Speek" };

// Ruta reservada: Paula la construye en feature/auth-pages
export default function ResetPasswordPage() {
  return <PagePlaceholder title="Reset password" owner="Paula" branch="feature/auth-pages" />;
}
