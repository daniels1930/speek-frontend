import Link from "next/link";
import { Calendar, ChevronRight, Package } from "lucide-react";
import { Card } from "@/components/Card";
import { formatProductPrice } from "@/features/shop";
import {
  formatOrderDate,
  getOrderItemsCount,
} from "../services/orders.service";
import type { Order } from "../types";
import OrderStatusBadge from "./OrderStatusBadge";

interface OrderCardProps {
  order: Order;
}

// Tarjeta de resumen de pedido en /orders: número, fecha, cantidad de productos, total y badge de estado
export default function OrderCard({ order }: OrderCardProps) {
  const totalUnits = getOrderItemsCount(order.items);
  const firstProductName = order.items?.[0]?.product?.name;
  const additionalItemsCount = Math.max(0, (order.items?.length ?? 0) - 1);

  const itemsPreview = firstProductName
    ? additionalItemsCount > 0
      ? `${firstProductName} + ${additionalItemsCount} more`
      : firstProductName
    : `${totalUnits} ${totalUnits === 1 ? "item" : "items"}`;

  return (
    <Link
      href={`/orders/${order.id}`}
      data-testid="order-card"
      className="group block focus-visible:outline-none"
    >
      <Card className="flex flex-col justify-between gap-4 p-5 transition-colors group-hover:border-primary/50 sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-start gap-4">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-field border border-base-300 bg-base-300/70 text-base-content/80 transition-colors group-hover:border-primary/40 group-hover:text-primary">
            <Package className="size-5" strokeWidth={1.75} aria-hidden="true" />
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-display text-base font-bold tracking-wide text-base-content uppercase transition-colors group-hover:text-primary">
                Order #{String(order.id).padStart(4, "0")}
              </h2>

              <OrderStatusBadge status={order.status} />
            </div>

            <p className="truncate text-sm text-base-content/75">
              {itemsPreview}
            </p>

            <div className="flex flex-wrap items-center gap-3 text-xs text-base-content/55">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="size-3.5" aria-hidden="true" />
                {formatOrderDate(order.created_at)}
              </span>

              <span>·</span>

              <span>
                {totalUnits} {totalUnits === 1 ? "item" : "items"}
              </span>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-4 border-t border-base-300 pt-3 sm:border-t-0 sm:pt-0">
          <div className="flex flex-col sm:items-end">
            <span className="text-[11px] font-medium tracking-wider text-base-content/55 uppercase">
              Total
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-base-content">
              {formatProductPrice(order.total)}
            </span>
          </div>

          <ChevronRight
            className="size-5 text-base-content/45 transition-transform group-hover:translate-x-0.5 group-hover:text-base-content"
            aria-hidden="true"
          />
        </div>
      </Card>
    </Link>
  );
}
