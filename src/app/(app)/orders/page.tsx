import type { Metadata } from "next";
import { Suspense } from "react";
import { OrdersListSkeleton, OrdersView } from "@/features/orders";

export const metadata: Metadata = { title: "My orders | Speek" };

export default function MyOrdersPage() {
  return (
    <Suspense fallback={<OrdersListSkeleton />}>
      <OrdersView />
    </Suspense>
  );
}
