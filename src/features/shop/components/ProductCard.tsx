import Link from "next/link";
import { Star } from "lucide-react";
import { Card } from "@/components/Card";
import { formatProductPrice } from "../services/shop.service";
import type { Product } from "../types";
import AddToCartButton from "./AddToCartButton";
import ProductImage from "./ProductImage";

interface ProductCardProps {
  product: Product;
}

// Tarjeta de producto para la grilla 3x3 de /shop (foto, categoría, nombre, precio y botón de agregar)
export default function ProductCard({ product }: ProductCardProps) {
  const categoryName = product.category?.name ?? "Parts";
  const vehicleLabel =
    product.vehicle_type === "moto"
      ? "Motorcycle"
      : product.vehicle_type === "carro"
        ? "Car"
        : null;

  return (
    <Card className="group flex h-full flex-col">
      <Link
        href={`/shop/${product.id}`}
        className="flex flex-1 flex-col focus-visible:outline-none"
      >
        <ProductImage
          src={product.photo}
          alt={product.name}
          vehicleType={product.vehicle_type}
          className="aspect-16/10 w-full border-b border-base-300"
          iconSize="size-8"
        />

        <div className="flex flex-1 flex-col gap-1.5 px-4 pt-3.5 pb-2">
          <p className="text-[11px] font-medium tracking-wider text-base-content/55 uppercase">
            {[categoryName, vehicleLabel].filter(Boolean).join(" · ")}
          </p>

          <h2 className="font-display line-clamp-1 text-base font-bold tracking-tight text-base-content transition-colors group-hover:text-primary">
            {product.name}
          </h2>

          {product.description && (
            <p className="line-clamp-1 text-xs text-base-content/60">
              {product.description}
            </p>
          )}

          {/* Indicador de calificación del diseño Figma (4.8 fijo porque Product no tiene columna rating) */}
          <div className="mt-0.5 flex items-center gap-1.5 text-xs text-base-content/70">
            <Star
              className="size-3.5 fill-warning text-warning"
              aria-hidden="true"
            />
            <span className="font-medium">4.8</span>
          </div>
        </div>
      </Link>

      {/* Pie de tarjeta: precio formateado y botón Add to cart */}
      <div className="flex items-center justify-between gap-3 px-4 pt-1 pb-4">
        <span className="font-display text-sm font-bold tracking-wide text-base-content">
          {formatProductPrice(product.price)}
        </span>

        <AddToCartButton product={product} variant="card" />
      </div>
    </Card>
  );
}
