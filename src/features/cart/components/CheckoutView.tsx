"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ChevronLeft } from "lucide-react";
import { ErrorState } from "@/components/error-state";
import {
  selectHasHydrated as selectSessionHydrated,
  selectIsAuthenticated,
  useSessionStore,
} from "@/shared/store/session.store";
import {
  selectCartError,
  selectCartHasHydrated,
  selectCartHasSynced,
  selectCartIsCheckingOut,
  selectCartIsLoading,
  selectCartItems,
  selectFetchCart,
  useCartStore,
} from "../store/cart.store";
import { CheckoutSkeleton } from "./CartSkeletons";
import OrderSummary from "./OrderSummary";

// Vista de página completa /checkout: comparte OrderSummary con el modal de /cart y redirige a /cart si está vacío
export default function CheckoutView() {
  const router = useRouter();
  const sessionHydrated = useSessionStore(selectSessionHydrated);
  const isAuthenticated = useSessionStore(selectIsAuthenticated);

  const cartHasHydrated = useCartStore(selectCartHasHydrated);
  const items = useCartStore(selectCartItems);
  const isLoading = useCartStore(selectCartIsLoading);
  const hasSynced = useCartStore(selectCartHasSynced);
  const isCheckingOut = useCartStore(selectCartIsCheckingOut);
  const error = useCartStore(selectCartError);
  const fetchCart = useCartStore(selectFetchCart);

  useEffect(() => {
    if (sessionHydrated && isAuthenticated) {
      fetchCart();
    }
  }, [sessionHydrated, isAuthenticated, fetchCart]);

  useEffect(() => {
    if (
      cartHasHydrated &&
      sessionHydrated &&
      hasSynced &&
      !isLoading &&
      !isCheckingOut &&
      !error &&
      items.length === 0
    ) {
      router.replace("/cart");
    }
  }, [
    cartHasHydrated,
    sessionHydrated,
    hasSynced,
    isLoading,
    isCheckingOut,
    error,
    items.length,
    router,
  ]);

  if (
    !cartHasHydrated ||
    !sessionHydrated ||
    (!hasSynced && isLoading && items.length === 0)
  ) {
    return <CheckoutSkeleton />;
  }

  if (error && items.length === 0) {
    return (
      <div className="mx-auto flex w-full max-w-md flex-col gap-6 py-8">
        <Link
          href="/cart"
          className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-base-content/70 transition-colors hover:text-base-content"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          Back to cart
        </Link>
        <ErrorState message={error} onRetry={fetchCart} />
      </div>
    );
  }

  if (items.length === 0) {
    return <CheckoutSkeleton />;
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <Link
          href="/cart"
          className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-base-content/70 transition-colors hover:text-base-content"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          Back to cart
        </Link>

        <h1 className="font-display text-3xl font-bold tracking-wider text-base-content uppercase italic lg:text-4xl">
          CHECKOUT
        </h1>
      </div>

      <div className="flex justify-center py-4">
        <OrderSummary mode="page" />
      </div>
    </div>
  );
}
