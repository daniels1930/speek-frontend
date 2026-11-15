import type { Metadata } from "next";
import { PagePlaceholder } from "@/components";

export const metadata: Metadata = { title: "Cart | Speek" };

// Ruta reservada: Sofía la construye en feature/cart
export default function CartPage() {
  return <PagePlaceholder title="Cart" owner="Sofía" branch="feature/cart" />;
}
