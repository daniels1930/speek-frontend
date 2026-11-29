import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutSkeleton, CheckoutView } from "@/features/cart";

export const metadata: Metadata = { title: "Checkout | Speek" };

export default function CheckoutPage() {
  return (
    <Suspense fallback={<CheckoutSkeleton />}>
      <CheckoutView />
    </Suspense>
  );
}
