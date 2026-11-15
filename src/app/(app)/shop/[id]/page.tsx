import type { Metadata } from "next";
import { PagePlaceholder } from "@/components";

export const metadata: Metadata = { title: "Product detail | Speek" };

// Ruta reservada: Sofía la construye en feature/shop-catalog
export default function ProductDetailPage() {
  return <PagePlaceholder title="Product detail" owner="Sofía" branch="feature/shop-catalog" />;
}
