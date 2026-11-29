import type {
  Product,
  ProductCategory,
  ProductFilters,
  ProductPhoto,
} from "../types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export class ProductNotFoundError extends Error {
  constructor(id: string) {
    super(`Product with id ${id} not found`);
    this.name = "ProductNotFoundError";
  }
}

// Petición pública directa con fetch para Server Components (sin depender de localStorage ni api.ts)
async function fetchPublicJson<T>(endpoint: string): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const message = Array.isArray(data.message) ? data.message[0] : data.message;
    const error = new Error(
      message || "Could not load shop data. Please try again.",
    ) as Error & {
      status?: number;
    };
    error.status = res.status;
    throw error;
  }

  return res.json();
}

/** Construye el query string; por defecto ordena por created_at DESC para mostrar lo más nuevo primero */
function buildProductQuery(filters: ProductFilters = {}): string {
  const params = new URLSearchParams();

  if (filters.search && filters.search.trim() !== "") {
    params.set("search", filters.search.trim());
  }
  if (filters.category_id && filters.category_id.trim() !== "") {
    params.set("category_id", filters.category_id.trim());
  }
  if (filters.vehicle_type === "carro" || filters.vehicle_type === "moto") {
    params.set("vehicle_type", filters.vehicle_type);
  }

  const sortBy =
    filters.sort_by && ["price", "name", "created_at"].includes(filters.sort_by)
      ? filters.sort_by
      : "created_at";
  const order =
    filters.order && ["ASC", "DESC"].includes(filters.order)
      ? filters.order
      : "DESC";

  params.set("sort_by", sortBy);
  params.set("order", order);

  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

/** Convierte el precio (string numeric del backend) y lo formatea como moneda con Intl.NumberFormat ($1,250,000) */
export function formatProductPrice(price: string | number): string {
  const numeric = typeof price === "number" ? price : Number(price);
  if (!Number.isFinite(numeric)) return "$0";
  return currencyFormatter.format(Math.round(numeric));
}

export const shopService = {
  /** GET /product con búsqueda, categoría, tipo de vehículo y orden (created_at DESC por defecto) */
  getProducts(filters: ProductFilters = {}): Promise<Product[]> {
    const query = buildProductQuery(filters);
    return fetchPublicJson<Product[]>(`/product${query}`);
  },

  /** GET /product/:id (lanza ProductNotFoundError si el id no existe o no es un bigint válido) */
  async getProductById(id: string): Promise<Product> {
    if (!/^\d+$/.test(id)) {
      throw new ProductNotFoundError(id);
    }
    try {
      return await fetchPublicJson<Product>(`/product/${encodeURIComponent(id)}`);
    } catch (err) {
      const status = (err as { status?: number })?.status;
      if (status === 404 || status === 400) {
        throw new ProductNotFoundError(id);
      }
      throw err;
    }
  },

  /** GET /product-category ordenado alfabéticamente por el backend */
  getCategories(): Promise<ProductCategory[]> {
    return fetchPublicJson<ProductCategory[]>("/product-category");
  },

  /** GET /product-photos?product_id=:id */
  getProductPhotos(productId: string): Promise<ProductPhoto[]> {
    return fetchPublicJson<ProductPhoto[]>(
      `/product-photos?product_id=${encodeURIComponent(productId)}`,
    );
  },
};
