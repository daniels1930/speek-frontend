import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Star } from "lucide-react";
import {
  formatProductPrice,
  ProductNotFoundError,
  shopService,
} from "../services/shop.service";
import type { Product } from "../types";
import AddToCartButton from "./AddToCartButton";
import ProductGallery from "./ProductGallery";
import ProductReviews from "./ProductReviews";
import RelatedProducts from "./RelatedProducts";
import ShopErrorRetry from "./ShopErrorRetry";

interface ProductDetailViewProps {
  paramsPromise: Promise<{ id: string }>;
}

// Server Component del detalle (/shop/[id]): obtiene el producto y hasta 4 productos de su misma categoría
export default async function ProductDetailView({
  paramsPromise,
}: ProductDetailViewProps) {
  const { id } = await paramsPromise;

  let product: Product | null = null;
  let sameCategoryProducts: Product[] = [];
  let errorMessage: string | null = null;

  try {
    product = await shopService.getProductById(id);

    if (product.category_id) {
      const categoryList = await shopService
        .getProducts({ category_id: product.category_id })
        .catch(() => [] as Product[]);
      sameCategoryProducts = categoryList
        .filter((item) => item.id !== product?.id)
        .slice(0, 4);
    }
  } catch (err) {
    if (err instanceof ProductNotFoundError) {
      notFound();
    }
    errorMessage =
      err instanceof Error
        ? err.message
        : "Could not load the product detail. Please try again.";
  }

  if (errorMessage || !product) {
    return (
      <div className="flex flex-col gap-6">
        <Link
          href="/shop"
          className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-base-content/70 transition-colors hover:text-base-content"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          Back
        </Link>
        <ShopErrorRetry message={errorMessage ?? "Product unavailable"} />
      </div>
    );
  }

  const categoryChip = product.category?.name ?? "General";
  const vehicleChip =
    product.vehicle_type === "moto"
      ? "Motorcycle"
      : product.vehicle_type === "carro"
        ? "Car"
        : "Universal";

  return (
    <div className="flex flex-col gap-8">
      {/* Enlace Back con flecha */}
      <Link
        href="/shop"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-base-content/70 transition-colors hover:text-base-content"
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
        Back
      </Link>

      {/* Bloque superior: galería a la izquierda e información + compra a la derecha */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ProductGallery
            productName={product.name}
            mainPhoto={product.photo}
            photos={product.photos}
            vehicleType={product.vehicle_type}
          />
        </div>

        <div className="flex flex-col justify-between gap-6 lg:col-span-5">
          <div className="flex flex-col gap-4">
            <h1 className="font-display text-2xl leading-tight font-bold tracking-wide text-base-content uppercase lg:text-3xl">
              {product.name}
            </h1>

            <p className="text-sm leading-relaxed text-base-content/75">
              {product.description ||
                "High-performance aftermarket component built for reliability and precision fitment."}
            </p>

            {/* 3 chips del Figma: calificación, categoría y tipo de vehículo */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="inline-flex h-7 items-center gap-1.5 rounded-field border border-base-300 bg-base-200 px-2.5 text-xs font-semibold text-base-content">
                <Star
                  className="size-3.5 fill-warning text-warning"
                  aria-hidden="true"
                />
                4.8
              </span>

              <span className="inline-flex h-7 items-center rounded-field border border-base-300 bg-base-200 px-3 text-xs font-semibold text-base-content/85">
                {categoryChip}
              </span>

              <span className="inline-flex h-7 items-center rounded-field border border-base-300 bg-base-200 px-3 text-xs font-semibold text-base-content/85">
                {vehicleChip}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-4 pt-2">
            <p className="font-display text-right text-3xl font-bold tracking-tight text-base-content lg:text-4xl">
              {formatProductPrice(product.price)}
            </p>

            <AddToCartButton product={product} variant="detail" />
          </div>
        </div>
      </div>

      {/* Bloque inferior: Reviews (izquierda) y You could also like (derecha) */}
      <div className="mt-4 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <ProductReviews />
        </div>

        <div className="lg:col-span-6">
          <RelatedProducts products={sameCategoryProducts} />
        </div>
      </div>
    </div>
  );
}
