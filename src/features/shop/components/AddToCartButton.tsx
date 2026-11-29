"use client";

import { useState, type MouseEvent } from "react";
import { Check, ShoppingCart } from "lucide-react";
import { useToastStore } from "@/shared/store/toast.store";
import type { Product } from "../types";

interface AddToCartButtonProps {
  product: Pick<Product, "id" | "name" | "price">;
  /** "card" para las tarjetas de /shop, "detail" para el botón rojo grande de /shop/[id] */
  variant?: "card" | "detail";
  className?: string;
}

// Función placeholder para "Add to cart": muestra un Toast sin crear el store del carrito (feature/cart)
export default function AddToCartButton({
  product,
  variant = "card",
  className = "",
}: AddToCartButtonProps) {
  const showToast = useToastStore((state) => state.show);
  const [justAdded, setJustAdded] = useState(false);

  function handleAddToCart(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();

    showToast(`${product.name} added to cart`, "success");
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  }

  if (variant === "detail") {
    return (
      <button
        type="button"
        onClick={handleAddToCart}
        className={`btn h-13 w-full gap-2 rounded-field border-0 bg-primary px-6 font-display text-sm font-bold tracking-wider text-primary-content uppercase shadow-none hover:bg-primary/85 active:scale-[0.98] ${className}`}
      >
        {justAdded ? (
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
      onClick={handleAddToCart}
      className={`btn h-8 min-h-8 gap-1.5 rounded-field border-0 px-3 text-xs font-semibold shadow-none transition-colors active:scale-[0.98] ${
        justAdded
          ? "bg-primary text-primary-content hover:bg-primary/90"
          : "bg-base-content text-base-100 hover:bg-primary hover:text-primary-content"
      } ${className}`}
    >
      {justAdded ? (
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
