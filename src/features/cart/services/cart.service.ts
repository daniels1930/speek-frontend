import { api } from "@/shared/lib/api";
import type {
  BackendCartItem,
  BackendCartResponse,
  CheckoutPreviewResponse,
  Order,
} from "../types";

export const cartService = {
  /** GET /cart/me -> obtiene los ítems y el total del carrito del usuario autenticado */
  getMyCart(): Promise<BackendCartResponse> {
    return api.get<BackendCartResponse>("/cart/me");
  },

  /** POST /cart -> agrega un producto al carrito (si ya existe en BD, el backend suma la cantidad) */
  addItem(productId: string, quantity = 1): Promise<BackendCartItem> {
    return api.post<BackendCartItem>("/cart", {
      product_id: productId,
      quantity,
    });
  },

  /** PATCH /cart/:id -> cambia la cantidad de una fila del carrito (mínimo 1) */
  updateItemQuantity(cartItemId: string, quantity: number): Promise<BackendCartItem> {
    return api.patch<BackendCartItem>(`/cart/${encodeURIComponent(cartItemId)}`, {
      quantity,
    });
  },

  /** DELETE /cart/:id -> elimina una fila del carrito del usuario */
  removeItem(cartItemId: string): Promise<void> {
    return api.delete<void>(`/cart/${encodeURIComponent(cartItemId)}`);
  },

  /** GET /orders/checkout-preview -> obtiene el resumen y el total calculado por el servidor antes de comprar */
  getCheckoutPreview(): Promise<CheckoutPreviewResponse> {
    return api.get<CheckoutPreviewResponse>("/orders/checkout-preview");
  },

  /** POST /orders -> convierte el carrito del servidor en un pedido y vacía la tabla Cart en BD */
  createOrder(): Promise<Order> {
    return api.post<Order>("/orders", {});
  },
};
