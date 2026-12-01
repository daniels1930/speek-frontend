"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ShoppingCart } from "lucide-react";
import {
  selectCartCount,
  selectCartHasHydrated,
  selectCartHasSynced,
  selectCartIsLoading,
  selectFetchCart,
  useCartStore,
} from "@/features/cart";
import {
  selectHasHydrated as selectSessionHydrated,
  selectIsAuthenticated,
  useSessionStore,
} from "@/shared/store/session.store";

type CartButtonProps = {
  count?: number;
};

// Carrito de la barra conectado a useCartStore: sincroniza con GET /cart/me cuando hay sesión activa
export default function CartButton({ count }: CartButtonProps) {
  const sessionHydrated = useSessionStore(selectSessionHydrated);
  const isAuthenticated = useSessionStore(selectIsAuthenticated);

  const cartHasHydrated = useCartStore(selectCartHasHydrated);
  const storeCount = useCartStore(selectCartCount);
  const hasSynced = useCartStore(selectCartHasSynced);
  const isLoading = useCartStore(selectCartIsLoading);
  const fetchCart = useCartStore(selectFetchCart);

  useEffect(() => {
    if (sessionHydrated && isAuthenticated && !hasSynced && !isLoading) {
      fetchCart();
    }
  }, [sessionHydrated, isAuthenticated, hasSynced, isLoading, fetchCart]);

  const visibleCount = count ?? (cartHasHydrated ? storeCount : 0);

  if (sessionHydrated && !isAuthenticated) return null;

  return (
    <Link
      href="/cart"
      prefetch={false}
      aria-label="Cart"
      className="btn btn-ghost btn-square relative size-11 lg:size-13"
    >
      <ShoppingCart className="size-5" strokeWidth={1.75} />
      {visibleCount > 0 && (
        <span className="badge badge-accent badge-xs absolute top-2 right-1.5">
          {visibleCount}
        </span>
      )}
    </Link>
  );
}
