import { api } from "@/shared/lib/api";
import type { Order, OrderItem } from "../types";

export class OrderNotFoundError extends Error {
  constructor(id: string) {
    super(`Order with id ${id} not found`);
    this.name = "OrderNotFoundError";
  }
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

const dateTimeFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

/** Formatea la fecha corta del pedido (ej. "Nov 29, 2026") */
export function formatOrderDate(dateStr: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return dateFormatter.format(date);
}

/** Formatea fecha y hora para el detalle del pedido */
export function formatOrderDateTime(dateStr: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return dateTimeFormatter.format(date);
}

/** Suma la cantidad total de unidades compradas en un pedido */
export function getOrderItemsCount(items: OrderItem[] = []): number {
  return items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
}

export const ordersService = {
  /** GET /orders/me -> lista los pedidos del usuario autenticado (más recientes primero) */
  getMyOrders(): Promise<Order[]> {
    return api.get<Order[]>("/orders/me");
  },

  /** GET /orders/:id -> obtiene el detalle del pedido (lanza OrderNotFoundError si no existe o es de otro usuario) */
  async getOrderById(id: string): Promise<Order> {
    if (!/^[1-9]\d*$/.test(id)) {
      throw new OrderNotFoundError(id);
    }

    try {
      return await api.get<Order>(`/orders/${encodeURIComponent(id)}`);
    } catch (err) {
      const message = err instanceof Error ? err.message : "";
      if (/not found|only view your own|positive integer|valid id/i.test(message)) {
        throw new OrderNotFoundError(id);
      }
      throw err;
    }
  },
};
