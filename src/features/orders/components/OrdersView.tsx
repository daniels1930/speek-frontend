"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ShoppingBag } from "lucide-react";
import { EmptyState, ErrorState, Pagination } from "@/components";
import {
  selectHasHydrated as selectSessionHydrated,
  selectIsAuthenticated,
  useSessionStore,
} from "@/shared/store/session.store";
import { useToastStore } from "@/shared/store/toast.store";
import { ordersService } from "../services/orders.service";
import type { Order } from "../types";
import OrderCard from "./OrderCard";
import { OrdersListSkeleton } from "./OrdersSkeletons";

const PAGE_SIZE = 6;

// Vista principal de /orders: carga los pedidos del usuario tras hidratar la sesión y pagina en cliente con "Load more"
export default function OrdersView() {
  const sessionHydrated = useSessionStore(selectSessionHydrated);
  const isAuthenticated = useSessionStore(selectIsAuthenticated);
  const showToast = useToastStore((state) => state.show);

  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [reloadTick, setReloadTick] = useState(0);

  const handleRetry = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadTick((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!sessionHydrated || !isAuthenticated) return;

    let active = true;
    ordersService
      .getMyOrders()
      .then((data) => {
        if (!active) return;
        setOrders(Array.isArray(data) ? data : []);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        const message =
          err instanceof Error
            ? err.message
            : "Could not load your orders. Please try again.";
        setError(message);
        showToast(message, "error");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [sessionHydrated, isAuthenticated, showToast, reloadTick]);

  if (!sessionHydrated || isLoading) {
    return <OrdersListSkeleton />;
  }

  const visibleOrders = orders.slice(0, visibleCount);
  const hasMore = visibleOrders.length < orders.length;

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-4">
        <span className="h-1 w-14 rounded-full bg-primary" />

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-display text-[40px] leading-tight font-bold tracking-[-0.48px] text-base-content uppercase italic lg:text-5xl lg:leading-[52px]">
                MY ORDERS
              </h1>
              {orders.length > 0 && (
                <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-base-300 px-2.5 text-xs font-semibold text-base-content/80">
                  {orders.length}
                </span>
              )}
            </div>

            <p className="pt-2 text-base leading-6 text-base-content/70 lg:text-lg">
              Track your aftermarket parts purchases and order history.
            </p>
          </div>
        </div>
      </header>

      {error && orders.length === 0 ? (
        <ErrorState message={error} onRetry={handleRetry} />
      ) : orders.length === 0 ? (
        <EmptyState
          title="No orders yet"
          description="You haven't placed any orders yet. Explore the shop to find parts for your build."
          action={
            <Link
              href="/shop"
              className="btn h-11 gap-2 rounded-field border-0 bg-primary px-6 font-display text-xs font-bold tracking-wider text-primary-content uppercase shadow-none hover:bg-primary/85"
            >
              <ShoppingBag className="size-4" aria-hidden="true" />
              Go to Shop
            </Link>
          }
        />
      ) : (
        <div className="flex flex-col gap-6">
          <section aria-label="Orders list" className="flex flex-col gap-4">
            {visibleOrders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </section>

          <Pagination
            shown={visibleOrders.length}
            total={orders.length}
            hasMore={hasMore}
            label="Load more orders"
            onLoadMore={() =>
              setVisibleCount((current) => current + PAGE_SIZE)
            }
          />
        </div>
      )}
    </div>
  );
}
