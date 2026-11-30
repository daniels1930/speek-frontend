import type { Product, ProductCategory, ProductVehicleType } from "@/features/shop";

export type CartProduct = {
  id: string;
  name: string;
  description: string | null;
  price: string | number;
  photo: string | null;
  vehicle_type: ProductVehicleType | null;
  category_id: string | null;
  category?: ProductCategory | null;
};

/** Fila de la tabla Cart devuelta por el backend (GET /cart/me, POST /cart, PATCH /cart/:id) */
export interface BackendCartItem {
  id: string;
  created_at?: string;
  user_id?: string;
  product_id: string;
  quantity: number;
  product: Product;
}

/** Respuesta de GET /cart/me */
export interface BackendCartResponse {
  items: BackendCartItem[];
  total: number;
}

/** Respuesta de GET /orders/checkout-preview */
export interface CheckoutPreviewResponse {
  items: BackendCartItem[];
  total: number;
  confirmation_required: boolean;
}

export type OrderStatus = "pending" | "completed" | "cancelled";

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  price_at_purchase: string;
  product?: Product;
}

/** Orden creada por POST /orders */
export interface Order {
  id: string;
  created_at: string;
  user_id: string;
  total: string;
  status: OrderStatus;
  items: OrderItem[];
}

/** Ítem normalizado dentro de useCartStore (persistido en localStorage bajo "speek_cart") */
export interface CartItem {
  /** ID de la fila en la tabla Cart del backend */
  id: string;
  /** ID del producto */
  productId: string;
  quantity: number;
  product: CartProduct;
}
