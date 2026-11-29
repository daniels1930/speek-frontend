"use client";

import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { Card } from "@/components/Card";
import { formatProductPrice, ProductImage } from "@/features/shop";
import type { CartItem } from "../types";

interface CartItemCardProps {
  item: CartItem;
  /** True mientras hay una petición PATCH o DELETE en curso para este ítem */
  isPending?: boolean;
  onUpdateQuantity: (cartItemId: string, nextQuantity: number) => void;
  onRemove: (cartItemId: string) => void;
}

// Tarjeta horizontal de producto en /cart (foto con placeholder, nombre, compatibilidad/detalle, precio, −/1/+ y papelera)
export default function CartItemCard({
  item,
  isPending = false,
  onUpdateQuantity,
  onRemove,
}: CartItemCardProps) {
  const { product, quantity } = item;

  const vehicleLabel =
    product.vehicle_type === "moto"
      ? "Motorcycle"
      : product.vehicle_type === "carro"
        ? "Car"
        : null;

  const subtitleParts = [
    product.category?.name,
    vehicleLabel,
    product.description,
  ].filter(Boolean);

  const subtitle =
    subtitleParts.length > 0 ? subtitleParts.join(" · ") : "Aftermarket part";

  return (
    <Card
      className={`flex items-center justify-between gap-4 p-4 transition-opacity ${
        isPending ? "opacity-70" : ""
      }`}
    >
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <Link
          href={`/shop/${item.productId}`}
          className="shrink-0 focus-visible:outline-none"
        >
          <ProductImage
            src={product.photo}
            alt={product.name}
            vehicleType={product.vehicle_type}
            className="size-16 rounded-field border border-base-300"
            iconSize="size-6"
            sizes="64px"
          />
        </Link>

        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <Link
            href={`/shop/${item.productId}`}
            className="font-display truncate text-sm font-bold text-base-content transition-colors hover:text-primary"
          >
            {product.name}
          </Link>

          <p className="truncate text-xs text-base-content/60">{subtitle}</p>

          <span className="font-display mt-0.5 text-sm font-bold text-base-content">
            {formatProductPrice(product.price)}
          </span>
        </div>
      </div>

      {/* Selector de cantidad (− 1 +) y botón de eliminar, deshabilitados mientras hay petición en curso */}
      <div className="flex shrink-0 items-center gap-3">
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={isPending || quantity <= 1}
            onClick={() => onUpdateQuantity(item.id, Math.max(1, quantity - 1))}
            aria-label={`Decrease quantity of ${product.name}`}
            className="btn btn-square size-7 min-h-7 rounded-field border border-base-300 bg-base-300/70 text-base-content hover:bg-base-300 disabled:opacity-35"
          >
            <Minus className="size-3.5" aria-hidden="true" />
          </button>

          <span
            aria-live="polite"
            className="w-7 text-center text-xs font-bold text-base-content"
          >
            {quantity}
          </span>

          <button
            type="button"
            disabled={isPending}
            onClick={() => onUpdateQuantity(item.id, quantity + 1)}
            aria-label={`Increase quantity of ${product.name}`}
            className="btn btn-square size-7 min-h-7 rounded-field border border-base-300 bg-base-300/70 text-base-content hover:bg-base-300 disabled:opacity-35"
          >
            <Plus className="size-3.5" aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          disabled={isPending}
          onClick={() => onRemove(item.id)}
          aria-label={`Remove ${product.name} from cart`}
          className="btn btn-ghost btn-square size-8 min-h-8 rounded-field text-base-content/65 hover:bg-error/15 hover:text-error disabled:opacity-35"
        >
          <Trash2 className="size-4" aria-hidden="true" />
        </button>
      </div>
    </Card>
  );
}
