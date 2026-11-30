"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/empty-state";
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
  selectCartIsLoading,
  selectCartItems,
  selectCartPendingIds,
  selectFetchCart,
  selectRemoveFromCart,
  selectUpdateCartQuantity,
  useCartStore,
} from "../store/cart.store";
import CartItemCard from "./CartItemCard";
import { CartSkeleton } from "./CartSkeletons";
import OrderSummary from "./OrderSummary";

// Vista principal de /cart con hidratación controlada, grilla de 2 columnas y modal de OrderSummary
export default function CartView() {
  const sessionHydrated = useSessionStore(selectSessionHydrated);
  const isAuthenticated = useSessionStore(selectIsAuthenticated);

  const cartHasHydrated = useCartStore(selectCartHasHydrated);
  const items = useCartStore(selectCartItems);
  const isLoading = useCartStore(selectCartIsLoading);
  const hasSynced = useCartStore(selectCartHasSynced);
  const error = useCartStore(selectCartError);
  const pendingIds = useCartStore(selectCartPendingIds);
  const fetchCart = useCartStore(selectFetchCart);
  const updateQuantity = useCartStore(selectUpdateCartQuantity);
  const removeItem = useCartStore(selectRemoveFromCart);

  const [isSummaryOpen, setIsSummaryOpen] = useState(false);

  useEffect(() => {
    if (sessionHydrated && isAuthenticated) {
      fetchCart();
    }
  }, [sessionHydrated, isAuthenticated, fetchCart]);

  useEffect(() => {
    if (!isSummaryOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsSummaryOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSummaryOpen]);

  // Evita parpadeo de carrito vacío antes de hidratar speek_cart y sincronizar con GET /cart/me
  if (
    !cartHasHydrated ||
    !sessionHydrated ||
    (isLoading && !hasSynced && items.length === 0)
  ) {
    return <CartSkeleton />;
  }

  return (
    <div className="flex flex-col gap-8">
      <header>
        <h1 className="font-display text-3xl font-bold tracking-wider text-base-content uppercase italic lg:text-4xl">
          MY CART
        </h1>
      </header>

      {error && items.length === 0 ? (
        <ErrorState message={error} onRetry={fetchCart} />
      ) : items.length === 0 ? (
        <EmptyState
          title="Your cart is empty"
          description="Explore our aftermarket parts catalog and add components to your build."
          action={
            <Link
              href="/shop"
              className="btn h-11 rounded-field border-0 bg-primary px-6 font-display text-xs font-bold tracking-wider text-primary-content uppercase shadow-none hover:bg-primary/85"
            >
              Go to Shop
            </Link>
          }
        />
      ) : (
        <>
          <section
            aria-label="Cart items"
            className="grid grid-cols-1 gap-5 lg:grid-cols-2"
          >
            {items.map((item) => (
              <CartItemCard
                key={item.id}
                item={item}
                isPending={Boolean(pendingIds[item.id])}
                onUpdateQuantity={updateQuantity}
                onRemove={removeItem}
              />
            ))}
          </section>

          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={() => setIsSummaryOpen(true)}
              className={`btn h-12 rounded-field border-0 px-8 font-display text-xs font-bold tracking-wider uppercase shadow-none transition-colors active:scale-[0.98] ${
                isSummaryOpen
                  ? "bg-base-300 text-base-content/50"
                  : "bg-primary text-primary-content hover:bg-primary/85"
              }`}
            >
              PAY FOR THE CART
            </button>
          </div>
        </>
      )}

      {/* Modal de resumen del pedido sobre /cart con fondo oscurecido */}
      {isSummaryOpen && items.length > 0 && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Order summary"
          onClick={() => setIsSummaryOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="flex w-full max-w-md justify-center"
          >
            <OrderSummary
              mode="modal"
              onClose={() => setIsSummaryOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
