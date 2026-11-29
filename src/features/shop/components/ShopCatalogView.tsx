import Link from "next/link";
import { Suspense } from "react";
import { EmptyState } from "@/components/empty-state";
import { shopService } from "../services/shop.service";
import type {
  Product,
  ProductCategory,
  ProductFilters,
  ProductSortField,
  ProductVehicleType,
  SortOrder,
} from "../types";
import ProductCard from "./ProductCard";
import ShopErrorRetry from "./ShopErrorRetry";
import ShopFilters from "./ShopFilters";
import ShopPagination from "./ShopPagination";

export const PRODUCTS_PER_PAGE = 9;

export type ShopSearchParams = {
  search?: string | string[];
  category_id?: string | string[];
  vehicle_type?: string | string[];
  sort_by?: string | string[];
  order?: string | string[];
  page?: string | string[];
};

function firstParam(value?: string | string[]): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

interface ShopCatalogViewProps {
  searchParamsPromise: Promise<ShopSearchParams>;
}

// Server Component del catálogo (/shop): pasa sort_by=created_at y order=DESC como orden inicial
export default async function ShopCatalogView({
  searchParamsPromise,
}: ShopCatalogViewProps) {
  const rawParams = await searchParamsPromise;

  const search = firstParam(rawParams.search)?.trim() || undefined;
  const category_id = firstParam(rawParams.category_id)?.trim() || undefined;

  const rawVehicle = firstParam(rawParams.vehicle_type);
  const vehicle_type: ProductVehicleType | undefined =
    rawVehicle === "carro" || rawVehicle === "moto" ? rawVehicle : undefined;

  const rawSort = firstParam(rawParams.sort_by);
  const sort_by: ProductSortField =
    rawSort === "price" || rawSort === "name" || rawSort === "created_at"
      ? rawSort
      : "created_at";

  const rawOrder = firstParam(rawParams.order)?.toUpperCase();
  const order: SortOrder =
    rawOrder === "ASC" || rawOrder === "DESC" ? rawOrder : "DESC";

  const parsedPage = Number.parseInt(firstParam(rawParams.page) ?? "1", 10);
  const requestedPage =
    Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const filters: ProductFilters = {
    search,
    category_id,
    vehicle_type,
    sort_by,
    order,
  };

  let products: Product[] = [];
  let categories: ProductCategory[] = [];
  let errorMessage: string | null = null;

  try {
    const [fetchedProducts, fetchedCategories] = await Promise.all([
      shopService.getProducts(filters),
      shopService.getCategories(),
    ]);
    products = fetchedProducts;
    categories = fetchedCategories;
  } catch (err) {
    errorMessage =
      err instanceof Error
        ? err.message
        : "Could not load products from the server.";
  }

  // Paginación de 9 productos por página (3x3) en el Server Component sobre el resultado filtrado del backend
  const totalProducts = products.length;
  const totalPages = Math.max(1, Math.ceil(totalProducts / PRODUCTS_PER_PAGE));
  const currentPage = Math.min(requestedPage, totalPages);
  const startIndex = (currentPage - 1) * PRODUCTS_PER_PAGE;
  const paginatedProducts = products.slice(
    startIndex,
    startIndex + PRODUCTS_PER_PAGE,
  );

  const hasActiveFilters = Boolean(
    search ||
      category_id ||
      vehicle_type ||
      sort_by !== "created_at" ||
      order !== "DESC",
  );

  return (
    <div className="flex flex-col gap-8">
      <Suspense
        fallback={
          <div className="h-24 w-full animate-pulse rounded-box bg-base-200" />
        }
      >
        <ShopFilters categories={categories} />
      </Suspense>

      {errorMessage ? (
        <ShopErrorRetry message={errorMessage} />
      ) : paginatedProducts.length === 0 ? (
        <EmptyState
          title="No products found"
          description={
            hasActiveFilters
              ? "No products match your current search or category filters."
              : "There are no products available in the shop right now."
          }
          action={
            hasActiveFilters ? (
              <Link
                href="/shop"
                className="btn btn-sm h-9 rounded-field border border-base-300 bg-base-200 px-4 text-xs font-semibold text-base-content hover:bg-base-300"
              >
                Clear filters
              </Link>
            ) : undefined
          }
        />
      ) : (
        <>
          <section
            aria-label="Products list"
            className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {paginatedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </section>

          <Suspense fallback={null}>
            <ShopPagination
              currentPage={currentPage}
              totalPages={totalPages}
            />
          </Suspense>
        </>
      )}
    </div>
  );
}
