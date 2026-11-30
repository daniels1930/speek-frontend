"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Calendar, ChevronLeft, Package, ShoppingBag } from "lucide-react";
import { Card, EmptyState, ErrorState } from "@/components";
import { formatProductPrice, ProductImage } from "@/features/shop";
import {
  selectHasHydrated as selectSessionHydrated,
  selectIsAuthenticated,
  useSessionStore,
} from "@/shared/store/session.store";
import { useToastStore } from "@/shared/store/toast.store";
import {
  formatOrderDate,
  formatOrderDateTime,
  getOrderItemsCount,
  OrderNotFoundError,
  ordersService,
} from "../services/orders.service";
import type { Order } from "../types";
import { OrderDetailSkeleton } from "./OrdersSkeletons";
import OrderStatusBadge from "./OrderStatusBadge";

interface OrderDetailViewProps {
  orderId?: string;
}

// Vista de detalle de un pedido (/orders/[id]): muestra productos con price_at_purchase, total, estado y fecha
export default function OrderDetailView({ orderId }: OrderDetailViewProps) {
  const params = useParams<{ id: string }>();
  const resolvedId = orderId ?? params?.id ?? "";

  const sessionHydrated = useSessionStore(selectSessionHydrated);
  const isAuthenticated = useSessionStore(selectIsAuthenticated);
  const showToast = useToastStore((state) => state.show);

  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isNotFound, setIsNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const handleRetry = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setIsNotFound(false);
    setReloadTick((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!sessionHydrated || !isAuthenticated) return;

    let active = true;
    ordersService
      .getOrderById(resolvedId)
      .then((data) => {
        if (!active) return;
        setOrder(data);
        setIsNotFound(false);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof OrderNotFoundError) {
          setIsNotFound(true);
          setOrder(null);
          return;
        }
        const message =
          err instanceof Error
            ? err.message
            : "Could not load the order details. Please try again.";
        setError(message);
        showToast(message, "error");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [sessionHydrated, isAuthenticated, resolvedId, showToast, reloadTick]);

  if (!sessionHydrated || isLoading) {
    return <OrderDetailSkeleton />;
  }

  if (isNotFound) {
    return (
      <div className="flex flex-col gap-6">
        <Link
          href="/orders"
          className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-base-content/70 transition-colors hover:text-base-content"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          Back to My Orders
        </Link>

        <EmptyState
          title="Order not found"
          description="The order you are looking for does not exist or does not belong to your account."
          action={
            <Link
              href="/orders"
              className="btn h-11 rounded-field border-0 bg-primary px-6 font-display text-xs font-bold tracking-wider text-primary-content uppercase shadow-none hover:bg-primary/85"
            >
              Back to My Orders
            </Link>
          }
        />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="flex flex-col gap-6">
        <Link
          href="/orders"
          className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-base-content/70 transition-colors hover:text-base-content"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          Back to My Orders
        </Link>

        <ErrorState
          message={error ?? "Could not load this order."}
          onRetry={handleRetry}
        />
      </div>
    );
  }

  const totalUnits = getOrderItemsCount(order.items);
  const items = order.items ?? [];

  return (
    <div className="flex flex-col gap-8">
      <Link
        href="/orders"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-base-content/70 transition-colors hover:text-base-content"
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
        Back to My Orders
      </Link>

      <header className="flex flex-col gap-4">
        <span className="h-1 w-14 rounded-full bg-primary" />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <h1 className="font-display text-3xl leading-tight font-bold tracking-[-0.48px] text-base-content uppercase italic lg:text-4xl">
              ORDER #{String(order.id).padStart(4, "0")}
            </h1>

            <p className="inline-flex items-center gap-2 text-sm text-base-content/65">
              <Calendar className="size-4" aria-hidden="true" />
              <span>Placed on {formatOrderDateTime(order.created_at)}</span>
            </p>
          </div>

          <OrderStatusBadge
            status={order.status}
            data-testid="order-status"
          />
        </div>
      </header>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Lista de productos comprados con price_at_purchase */}
        <section
          aria-label="Purchased items"
          className="flex flex-col gap-4 lg:col-span-8"
        >
          {items.length === 0 ? (
            <EmptyState
              title="No items in this order"
              description="This order has no recorded items."
            />
          ) : (
            items.map((item) => {
              const product = item.product;
              const productName =
                product?.name ?? `Product #${item.product_id}`;
              const unitPrice = Number(item.price_at_purchase) || 0;
              const lineSubtotal = unitPrice * (Number(item.quantity) || 1);

              return (
                <Card
                  key={item.id}
                  className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-4">
                    <Link
                      href={`/shop/${item.product_id}`}
                      className="shrink-0 focus-visible:outline-none"
                    >
                      <ProductImage
                        src={product?.photo ?? null}
                        alt={productName}
                        vehicleType={product?.vehicle_type ?? null}
                        className="size-16 rounded-field border border-base-300"
                        iconSize="size-6"
                        sizes="64px"
                      />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <Link
                        href={`/shop/${item.product_id}`}
                        className="font-display truncate text-base font-bold text-base-content transition-colors hover:text-primary"
                      >
                        {productName}
                      </Link>

                      {product?.description && (
                        <p className="truncate text-xs text-base-content/60">
                          {product.description}
                        </p>
                      )}

                      <p className="text-xs font-medium text-base-content/75">
                        Qty: <strong>{item.quantity}</strong> ·{" "}
                        {formatProductPrice(item.price_at_purchase)} each
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col border-t border-base-300 pt-2 sm:items-end sm:border-t-0 sm:pt-0">
                    <span className="text-[11px] font-medium tracking-wider text-base-content/55 uppercase">
                      Subtotal
                    </span>
                    <span className="font-display text-base font-bold text-base-content">
                      {formatProductPrice(lineSubtotal)}
                    </span>
                  </div>
                </Card>
              );
            })
          )}
        </section>

        {/* Tarjeta lateral de resumen del pedido */}
        <aside aria-label="Order summary" className="lg:col-span-4">
          <Card className="flex flex-col gap-5 p-6">
            <div className="flex items-center gap-2.5">
              <Package
                className="size-5 text-base-content/80"
                aria-hidden="true"
              />
              <h2 className="font-display text-lg font-bold tracking-wide text-base-content uppercase">
                Order summary
              </h2>
            </div>

            <div className="flex flex-col gap-3 text-sm">
              <div className="flex items-center justify-between text-base-content/75">
                <span>Order number</span>
                <span className="font-display font-semibold text-base-content">
                  #{String(order.id).padStart(4, "0")}
                </span>
              </div>

              <div className="flex items-center justify-between text-base-content/75">
                <span>Date</span>
                <span className="font-medium text-base-content">
                  {formatOrderDate(order.created_at)}
                </span>
              </div>

              <div className="flex items-center justify-between text-base-content/75">
                <span>
                  Items ({totalUnits} {totalUnits === 1 ? "unit" : "units"})
                </span>
                <span className="font-display font-semibold text-base-content">
                  {formatProductPrice(order.total)}
                </span>
              </div>
            </div>

            <div className="flex items-baseline justify-between border-t border-base-300 pt-4">
              <span className="text-sm font-bold text-base-content">Total</span>
              <span
                data-testid="order-total"
                className="font-display text-2xl font-bold tracking-tight text-base-content"
              >
                {formatProductPrice(order.total)}
              </span>
            </div>

            <div className="flex flex-col gap-2.5 pt-1">
              <Link
                href="/shop"
                className="btn h-11 w-full gap-2 rounded-field border-0 bg-primary px-5 font-display text-xs font-bold tracking-wider text-primary-content uppercase shadow-none hover:bg-primary/85"
              >
                <ShoppingBag className="size-4" aria-hidden="true" />
                Continue shopping
              </Link>

              <Link
                href="/orders"
                className="btn h-10 w-full rounded-field border border-base-300 bg-base-200 px-5 text-xs font-semibold text-base-content shadow-none hover:bg-base-300"
              >
                Back to My Orders
              </Link>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
