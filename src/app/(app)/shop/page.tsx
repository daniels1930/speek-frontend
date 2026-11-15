import type { Metadata } from "next";
import { PagePlaceholder } from "@/components";

export const metadata: Metadata = { title: "Shop | Speek" };

// Ruta reservada: Sofía la construye en feature/shop-catalog
export default function ShopPage() {
  return <PagePlaceholder title="Shop" owner="Sofía" branch="feature/shop-catalog" />;
}
