import type { Metadata } from "next";
import { PagePlaceholder } from "@/components";

export const metadata: Metadata = { title: "Checkout | Speek" };

// Ruta reservada: Sofía la construye en feature/cart
export default function CheckoutPage() {
  return <PagePlaceholder title="Checkout" owner="Sofía" branch="feature/cart" />;
}
