import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderDetailSkeleton, OrderDetailView } from "@/features/orders";

export const metadata: Metadata = { title: "Order detail | Speek" };

export default function OrderDetailPage() {
  return (
    <Suspense fallback={<OrderDetailSkeleton />}>
      <OrderDetailView />
    </Suspense>
  );
}
