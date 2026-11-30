import type { Metadata } from "next";
import { Suspense } from "react";
import { CartSkeleton, CartView } from "@/features/cart";

export const metadata: Metadata = { title: "Cart | Speek" };

export default function CartPage() {
  return (
    <Suspense fallback={<CartSkeleton />}>
      <CartView />
    </Suspense>
  );
}
