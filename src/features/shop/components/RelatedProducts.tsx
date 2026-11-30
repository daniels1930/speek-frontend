import Link from "next/link";
import { Card } from "@/components/Card";
import { EmptyState } from "@/components/empty-state";
import { formatProductPrice } from "../services/shop.service";
import type { Product } from "../types";
import ProductImage from "./ProductImage";

interface RelatedProductsProps {
  products: Product[];
}

// Bloque "YOU COULD ALSO LIKE" con hasta 4 productos compactos de la misma categoría
export default function RelatedProducts({ products }: RelatedProductsProps) {
  const items = products.slice(0, 4);

  return (
    <section
      aria-labelledby="related-products-heading"
      className="flex flex-col gap-4"
    >
      <h2
        id="related-products-heading"
        className="font-display text-lg font-bold tracking-wider text-base-content uppercase"
      >
        YOU COULD ALSO LIKE
      </h2>

      {items.length === 0 ? (
        <EmptyState
          title="No related products"
          description="There are no other products in this category yet."
        />
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((item) => {
            const categoryLabel = item.category?.name ?? "Parts";
            const vehicleLabel =
              item.vehicle_type === "moto"
                ? "Motorcycle"
                : item.vehicle_type === "carro"
                  ? "Car"
                  : null;

            return (
              <Link
                key={item.id}
                href={`/shop/${item.id}`}
                className="group block focus-visible:outline-none"
              >
                <Card className="flex items-center gap-4 p-3 transition-colors group-hover:border-primary/50">
                  <ProductImage
                    src={item.photo}
                    alt={item.name}
                    vehicleType={item.vehicle_type}
                    className="size-14 shrink-0 rounded-field border border-base-300"
                    iconSize="size-5"
                    sizes="56px"
                  />

                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <p className="text-[11px] font-medium tracking-wider text-base-content/55 uppercase">
                      {[categoryLabel, vehicleLabel].filter(Boolean).join(" · ")}
                    </p>
                    <h3 className="font-display truncate text-sm font-bold text-base-content transition-colors group-hover:text-primary">
                      {item.name}
                    </h3>
                    <span className="font-display text-xs font-semibold text-base-content/85">
                      {formatProductPrice(item.price)}
                    </span>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
