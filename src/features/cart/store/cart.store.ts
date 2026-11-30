import { create } from "zustand";
import {
  createJSONStorage,
  devtools,
  persist,
  type StateStorage,
} from "zustand/middleware";
import { useSessionStore } from "@/shared/store/session.store";
import { useToastStore } from "@/shared/store/toast.store";
import { cartService } from "../services/cart.service";
import type {
  BackendCartItem,
  CartItem,
  CartProduct,
  Order,
} from "../types";

const CART_STORAGE_KEY = "speek_cart";

const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

const safeLocalStorage = createJSONStorage(() =>
  typeof window !== "undefined" ? window.localStorage : noopStorage,
);

type PersistedCart = {
  items: CartItem[];
};

function normalizeCartItem(
  raw: BackendCartItem,
  fallbackProduct?: CartProduct,
): CartItem {
  const prod = raw.product ?? fallbackProduct;
  return {
    id: String(raw.id),
    productId: String(raw.product_id ?? prod?.id ?? ""),
    quantity: Math.max(1, Number(raw.quantity) || 1),
    product: {
      id: String(prod?.id ?? raw.product_id ?? ""),
      name: prod?.name ?? "Product",
      description: prod?.description ?? null,
      price: prod?.price ?? 0,
      photo: prod?.photo ?? null,
      vehicle_type: prod?.vehicle_type ?? null,
      category_id: prod?.category_id ?? null,
      category: prod?.category ?? null,
    },
  };
}

function calculateTotal(items: CartItem[]): number {
  return items.reduce(
    (sum, item) => sum + (Number(item.product.price) || 0) * item.quantity,
    0,
  );
}

export type CartState = {
  items: CartItem[];
  /** Indica si Zustand ya rehidrató speek_cart desde localStorage */
  hasHydrated: boolean;
  /** True mientras GET /cart/me está cargando */
  isLoading: boolean;
  /** True si ya se sincronizó al menos una vez con GET /cart/me en esta sesión */
  hasSynced: boolean;
  /** Mensaje de error si falla la carga inicial de GET /cart/me */
  error: string | null;
  /** Mapa de IDs de ítems con petición en curso (evita dobles clics en − / + / papelera) */
  pendingIds: Record<string, boolean>;
  /** True mientras POST /orders está en curso */
  isCheckingOut: boolean;

  /** Sincroniza el carrito con el backend (GET /cart/me), que es la fuente de verdad */
  fetchCart: () => Promise<void>;
  /** Agrega un producto al carrito en el backend (POST /cart) y actualiza el store */
  addItem: (product: CartProduct, quantity?: number) => Promise<boolean>;
  /** Cambia la cantidad de un ítem (mínimo 1) en el backend (PATCH /cart/:id) */
  updateQuantity: (cartItemId: string, quantity: number) => Promise<boolean>;
  /** Quita un ítem del carrito en el backend (DELETE /cart/:id) */
  removeItem: (cartItemId: string) => Promise<boolean>;
  /** Vacía el carrito localmente (se usa tras POST /orders y al cerrar sesión) */
  clear: () => void;
  /** Calcula el total de los ítems actuales en el store */
  getTotal: () => number;
  /** Crea el pedido en el backend (POST /orders), vacía el carrito y muestra Toast */
  confirmPurchase: () => Promise<Order | null>;
  setHasHydrated: (hydrated: boolean) => void;
};

/**
 * Store global del carrito (Zustand + persist + devtools).
 * Persiste únicamente `{ items }` en localStorage bajo la clave `"speek_cart"` para mostrar
 * el carrito al instante mientras se sincroniza con el backend (`GET /cart/me`), que es la fuente de verdad.
 *
 * Cómo usarlo desde `shop-catalog` u otros módulos:
 * ```ts
 * import {
 *   useCartStore,
 *   selectCartItems,
 *   selectCartCount,
 *   selectCartTotal,
 *   selectAddToCart,
 *   selectClearCart,
 * } from "@/features/cart";
 *
 * const items = useCartStore(selectCartItems);
 * const count = useCartStore(selectCartCount);
 * const total = useCartStore(selectCartTotal);
 * const addItem = useCartStore(selectAddToCart);
 * ```
 */
export const useCartStore = create<CartState>()(
  devtools(
    persist(
      (set, get) => ({
        items: [],
        hasHydrated: false,
        isLoading: false,
        hasSynced: false,
        error: null,
        pendingIds: {},
        isCheckingOut: false,

        fetchCart: async () => {
          if (!useSessionStore.getState().isAuthenticated) {
            set({ isLoading: false, hasSynced: true, error: null }, false, "cart/skipUnauth");
            return;
          }

          set({ isLoading: true, error: null }, false, "cart/fetchStart");
          try {
            const response = await cartService.getMyCart();
            const normalized = (response.items ?? []).map((item) =>
              normalizeCartItem(item),
            );
            set(
              {
                items: normalized,
                isLoading: false,
                hasSynced: true,
                error: null,
              },
              false,
              "cart/fetchSuccess",
            );
          } catch (err) {
            const message =
              err instanceof Error
                ? err.message
                : "Could not load your cart. Please try again.";
            set(
              { isLoading: false, hasSynced: true, error: message },
              false,
              "cart/fetchError",
            );
          }
        },

        addItem: async (product, quantity = 1) => {
          const safeQty = Math.max(1, Math.floor(quantity));
          const key = `product-${product.id}`;
          if (get().pendingIds[key]) return false;

          set(
            (state) => ({
              pendingIds: { ...state.pendingIds, [key]: true },
            }),
            false,
            "cart/addPending",
          );

          try {
            const created = await cartService.addItem(product.id, safeQty);
            const existing = get().items.find(
              (item) =>
                item.id === String(created.id) ||
                item.productId === String(product.id),
            );
            const normalized = normalizeCartItem(
              created,
              existing?.product ?? product,
            );

            set(
              (state) => {
                const exists = state.items.some(
                  (item) =>
                    item.id === normalized.id ||
                    item.productId === normalized.productId,
                );
                const nextItems = exists
                  ? state.items.map((item) =>
                      item.id === normalized.id ||
                      item.productId === normalized.productId
                        ? normalized
                        : item,
                    )
                  : [...state.items, normalized];
                const nextPending = { ...state.pendingIds };
                delete nextPending[key];

                return {
                  items: nextItems,
                  pendingIds: nextPending,
                };
              },
              false,
              "cart/addSuccess",
            );

            useToastStore
              .getState()
              .show(`${product.name} added to cart`, "success");
            return true;
          } catch (err) {
            set(
              (state) => {
                const nextPending = { ...state.pendingIds };
                delete nextPending[key];
                return { pendingIds: nextPending };
              },
              false,
              "cart/addError",
            );

            const message =
              err instanceof Error
                ? err.message
                : "Could not add product to cart.";
            useToastStore.getState().show(message, "error");
            return false;
          }
        },

        updateQuantity: async (cartItemId, quantity) => {
          const safeQty = Math.max(1, Math.floor(quantity));
          if (get().pendingIds[cartItemId]) return false;

          const currentItem = get().items.find((item) => item.id === cartItemId);
          if (!currentItem || currentItem.quantity === safeQty) return true;

          set(
            (state) => ({
              pendingIds: { ...state.pendingIds, [cartItemId]: true },
            }),
            false,
            "cart/updatePending",
          );

          try {
            const updated = await cartService.updateItemQuantity(
              cartItemId,
              safeQty,
            );
            const normalized = normalizeCartItem(updated, currentItem.product);

            set(
              (state) => {
                const nextPending = { ...state.pendingIds };
                delete nextPending[cartItemId];
                return {
                  items: state.items.map((item) =>
                    item.id === cartItemId ? normalized : item,
                  ),
                  pendingIds: nextPending,
                };
              },
              false,
              "cart/updateSuccess",
            );
            return true;
          } catch (err) {
            set(
              (state) => {
                const nextPending = { ...state.pendingIds };
                delete nextPending[cartItemId];
                return { pendingIds: nextPending };
              },
              false,
              "cart/updateError",
            );

            const message =
              err instanceof Error
                ? err.message
                : "Could not update item quantity.";
            useToastStore.getState().show(message, "error");
            return false;
          }
        },

        removeItem: async (cartItemId) => {
          if (get().pendingIds[cartItemId]) return false;

          const target = get().items.find((item) => item.id === cartItemId);
          if (!target) return false;

          set(
            (state) => ({
              pendingIds: { ...state.pendingIds, [cartItemId]: true },
            }),
            false,
            "cart/removePending",
          );

          try {
            await cartService.removeItem(cartItemId);
            set(
              (state) => {
                const nextPending = { ...state.pendingIds };
                delete nextPending[cartItemId];
                return {
                  items: state.items.filter((item) => item.id !== cartItemId),
                  pendingIds: nextPending,
                };
              },
              false,
              "cart/removeSuccess",
            );
            useToastStore
              .getState()
              .show(`${target.product.name} removed from cart`, "info");
            return true;
          } catch (err) {
            set(
              (state) => {
                const nextPending = { ...state.pendingIds };
                delete nextPending[cartItemId];
                return { pendingIds: nextPending };
              },
              false,
              "cart/removeError",
            );

            const message =
              err instanceof Error
                ? err.message
                : "Could not remove item from cart.";
            useToastStore.getState().show(message, "error");
            return false;
          }
        },

        clear: () => {
          set(
            {
              items: [],
              error: null,
              pendingIds: {},
              hasSynced: false,
            },
            false,
            "cart/clear",
          );
        },

        getTotal: () => calculateTotal(get().items),

        confirmPurchase: async () => {
          if (get().isCheckingOut) return null;

          set({ isCheckingOut: true }, false, "cart/checkoutStart");
          try {
            const order = await cartService.createOrder();
            get().clear();
            set({ isCheckingOut: false }, false, "cart/checkoutSuccess");
            useToastStore
              .getState()
              .show("Order placed successfully!", "success");
            return order;
          } catch (err) {
            set({ isCheckingOut: false }, false, "cart/checkoutError");
            const message =
              err instanceof Error
                ? err.message
                : "Could not complete your purchase. Please try again.";
            useToastStore.getState().show(message, "error");
            return null;
          }
        },

        setHasHydrated: (hydrated) => {
          set({ hasHydrated: hydrated }, false, "cart/setHasHydrated");
        },
      }),
      {
        name: CART_STORAGE_KEY,
        storage: safeLocalStorage,
        // Solo persiste los ítems del carrito en speek_cart
        partialize: (state): PersistedCart => ({
          items: state.items,
        }),
        onRehydrateStorage: () => (state) => {
          if (typeof window === "undefined") return;
          if (state) {
            state.setHasHydrated(true);
          } else {
            useCartStore.setState({ hasHydrated: true });
          }
        },
      },
    ),
    {
      name: "CartStore",
      enabled: process.env.NODE_ENV !== "production",
    },
  ),
);

// Vacía automáticamente el carrito cuando la sesión se cierra o expira
if (typeof window !== "undefined") {
  useSessionStore.subscribe((state, prevState) => {
    if (prevState.isAuthenticated && !state.isAuthenticated) {
      useCartStore.getState().clear();
    }
  });
}

// Selectores para evitar re-renders innecesarios al suscribirse a useCartStore(...)
export const selectCartItems = (state: CartState): CartItem[] => state.items;
export const selectCartCount = (state: CartState): number =>
  state.items.reduce((acc, item) => acc + item.quantity, 0);
export const selectCartTotal = (state: CartState): number =>
  calculateTotal(state.items);
export const selectCartHasHydrated = (state: CartState): boolean =>
  state.hasHydrated;
export const selectCartIsLoading = (state: CartState): boolean =>
  state.isLoading;
export const selectCartHasSynced = (state: CartState): boolean =>
  state.hasSynced;
export const selectCartError = (state: CartState): string | null => state.error;
export const selectCartPendingIds = (
  state: CartState,
): Record<string, boolean> => state.pendingIds;
export const selectCartIsCheckingOut = (state: CartState): boolean =>
  state.isCheckingOut;
export const selectFetchCart = (state: CartState): CartState["fetchCart"] =>
  state.fetchCart;
export const selectAddToCart = (state: CartState): CartState["addItem"] =>
  state.addItem;
export const selectUpdateCartQuantity = (
  state: CartState,
): CartState["updateQuantity"] => state.updateQuantity;
export const selectRemoveFromCart = (
  state: CartState,
): CartState["removeItem"] => state.removeItem;
export const selectClearCart = (state: CartState): CartState["clear"] =>
  state.clear;
export const selectConfirmPurchase = (
  state: CartState,
): CartState["confirmPurchase"] => state.confirmPurchase;
