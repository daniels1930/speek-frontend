import type { Metadata } from "next";
import { PagePlaceholder } from "@/components";

export const metadata: Metadata = { title: "My orders | Speek" };

// Ruta reservada: Sofía la construye en feature/orders
export default function MyOrdersPage() {
  return <PagePlaceholder title="My orders" owner="Sofía" branch="feature/orders" />;
}
