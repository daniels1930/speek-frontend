import type { Product } from "@/features/shop";

export type OrderStatus = "pending" | "completed" | "cancelled";

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  /** Precio unitario congelado al momento de la compra (numeric de PostgreSQL como string) */
  price_at_purchase: string | number;
  product?: Product | null;
}

export interface Order {
  id: string;
  created_at: string;
  user_id: string;
  /** Total del pedido (numeric de PostgreSQL como string) */
  total: string | number;
  status: OrderStatus;
  items: OrderItem[];
}
