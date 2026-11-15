import type { Metadata } from "next";
import { PagePlaceholder } from "@/components";

export const metadata: Metadata = { title: "Forgot password | Speek" };

// Ruta reservada: Paula la construye en feature/auth-pages
export default function ForgotPasswordPage() {
  return <PagePlaceholder title="Forgot password" owner="Paula" branch="feature/auth-pages" />;
}
