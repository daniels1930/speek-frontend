"use client";

import { useState, type MouseEvent } from "react";
import { useRouter } from "next/navigation";
import { Check, ShoppingCart } from "lucide-react";
import {
  selectAddToCart,
  selectCartPendingIds,
  useCartStore,
} from "@/features/cart";
import {
  selectHasHydrated as selectSessionHasHydrated,
  selectIsAuthenticated,
  useSessionStore,
} from "@/shared/store/session.store";
import type { Product } from "../types";

interface AddToCartButtonProps {
  product: Pick<
    Product,
    | "id"
    | "name"
    | "price"
    | "description"
    | "photo"
    | "vehicle_type"
    | "category_id"
    | "category"
  >;
  /** "card" para las tarjetas de /shop, "detail" para el botón rojo grande de /shop/[id] */
  variant?: "card" | "detail";
  className?: string;
}

// Botón "Add to cart" conectado a useCartStore (POST /cart + Toast) con bloqueo contra dobles clics
export default function AddToCartButton({
  product,
  variant = "card",
  className = "",
}: AddToCartButtonProps) {
  const router = useRouter();
  const sessionHasHydrated = useSessionStore(selectSessionHasHydrated);
  const isAuthenticated = useSessionStore(selectIsAuthenticated);
  const addItem = useCartStore(selectAddToCart);
  const pendingIds = useCartStore(selectCartPendingIds);
  const [justAdded, setJustAdded] = useState(false);

  const isPending = Boolean(pendingIds[`product-${product.id}`]);

  async function handleAddToCart(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    if (!sessionHasHydrated) return;
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    if (isPending) return;

    const ok = await addItem(
      {
        id: product.id,
        name: product.name,
        description: product.description ?? null,
        price: product.price,
        photo: product.photo ?? null,
        vehicle_type: product.vehicle_type ?? null,
        category_id: product.category_id ?? null,
        category: product.category ?? null,
      },
      1,
    );

    if (ok) {
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1400);
    }
  }

  if (variant === "detail") {
    return (
      <button
        type="button"
        disabled={!sessionHasHydrated || isPending}
        onClick={handleAddToCart}
        className={`btn h-13 w-full gap-2 rounded-field border-0 bg-primary px-6 font-display text-sm font-bold tracking-wider text-primary-content uppercase shadow-none hover:bg-primary/85 active:scale-[0.98] disabled:opacity-60 ${className}`}
      >
        {isPending ? (
          <span className="loading loading-spinner loading-sm" />
        ) : justAdded ? (
          <>
            <Check className="size-4" aria-hidden="true" />
            Added to cart
          </>
        ) : (
          <>
            <ShoppingCart className="size-4" aria-hidden="true" />
            Add to cart
          </>
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      disabled={!sessionHasHydrated || isPending}
      onClick={handleAddToCart}
      className={`btn h-8 min-h-8 gap-1.5 rounded-field border-0 px-3 text-xs font-semibold shadow-none transition-colors active:scale-[0.98] disabled:opacity-60 ${
        justAdded
          ? "bg-primary text-primary-content hover:bg-primary/90"
          : "bg-base-content text-base-100 hover:bg-primary hover:text-primary-content"
      } ${className}`}
    >
      {isPending ? (
        <span className="loading loading-spinner loading-xs" />
      ) : justAdded ? (
        <>
          <Check className="size-3.5" aria-hidden="true" />
          Added
        </>
      ) : (
        "Add to cart"
      )}
    </button>
  );
}
