import type { Metadata } from "next";
import { PagePlaceholder } from "@/components";

export const metadata: Metadata = { title: "Order detail | Speek" };

// Ruta reservada: Sofía la construye en feature/orders
export default function OrderDetailPage() {
  return <PagePlaceholder title="Order detail" owner="Sofía" branch="feature/orders" />;
}
