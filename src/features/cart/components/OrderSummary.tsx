"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, Lock, X } from "lucide-react";
import { Card } from "@/components/Card";
import { formatProductPrice } from "@/features/shop";
import { useToastStore } from "@/shared/store/toast.store";
import { cartService } from "../services/cart.service";
import {
  selectCartIsCheckingOut,
  selectCartItems,
  selectConfirmPurchase,
  useCartStore,
} from "../store/cart.store";
import type { CheckoutPreviewResponse } from "../types";

interface OrderSummaryProps {
  /** "modal" cuando se abre sobre /cart, "page" cuando se renderiza en /checkout */
  mode?: "modal" | "page";
  onClose?: () => void;
}

// Componente de resumen compartido entre el modal de /cart y la página /checkout.
// Obtiene el total oficial del servidor mediante GET /orders/checkout-preview antes de enviar POST /orders.
export default function OrderSummary({
  mode = "modal",
  onClose,
}: OrderSummaryProps) {
  const router = useRouter();
  const items = useCartStore(selectCartItems);
  const isCheckingOut = useCartStore(selectCartIsCheckingOut);
  const confirmPurchase = useCartStore(selectConfirmPurchase);
  const showToast = useToastStore((state) => state.show);

  const [preview, setPreview] = useState<CheckoutPreviewResponse | null>(null);
  const [isLoadingPreview, setIsLoadingPreview] = useState(true);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const handleRetryPreview = useCallback(() => {
    setIsLoadingPreview(true);
    setPreviewError(null);
    setReloadTick((n) => n + 1);
  }, []);

  useEffect(() => {
    let active = true;
    cartService
      .getCheckoutPreview()
      .then((data) => {
        if (!active) return;
        setPreview(data);
        setPreviewError(null);
      })
      .catch((err) => {
        if (!active) return;
        const message =
          err instanceof Error
            ? err.message
            : "Could not load checkout preview from server.";
        setPreviewError(message);
        showToast(message, "error");
      })
      .finally(() => {
        if (active) setIsLoadingPreview(false);
      });

    return () => {
      active = false;
    };
  }, [showToast, items.length, reloadTick]);

  const serverItemCount = preview
    ? preview.items.reduce((sum, item) => sum + Number(item.quantity || 0), 0)
    : items.reduce((sum, item) => sum + item.quantity, 0);

  const serverTotal = preview ? preview.total : 0;

  async function handleConfirmPurchase() {
    const order = await confirmPurchase();
    if (order) {
      onClose?.();
      router.push(`/orders/${order.id}`);
    }
  }

  return (
    <Card className="relative flex w-full max-w-md flex-col gap-5 border border-base-300 bg-base-200 p-6 shadow-2xl">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-lg font-bold tracking-wide text-base-content">
          Order summary
        </h2>

        {mode === "modal" && onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order summary"
            className="btn btn-ghost btn-square size-8 min-h-8 rounded-field text-base-content/60 hover:text-base-content"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {isLoadingPreview ? (
        <div
          className="flex flex-col gap-3 py-2"
          role="status"
          aria-label="Loading order summary from server"
        >
          <div className="flex items-center justify-between">
            <div className="skeleton h-4 w-32 rounded bg-base-300" />
            <div className="skeleton h-4 w-24 rounded bg-base-300" />
          </div>
          <div className="border-t border-base-300 pt-3">
            <div className="flex items-center justify-between">
              <div className="skeleton h-5 w-16 rounded bg-base-300" />
              <div className="skeleton h-7 w-36 rounded bg-base-300" />
            </div>
          </div>
        </div>
      ) : previewError ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-3 rounded-field border border-error/40 bg-error/10 p-4 text-center"
        >
          <p className="text-xs text-base-content/80">{previewError}</p>
          <button
            type="button"
            onClick={handleRetryPreview}
            className="btn btn-xs h-8 rounded-field border border-base-300 bg-base-200 px-3 text-xs font-semibold text-base-content hover:bg-base-300"
          >
            Retry preview
          </button>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-2.5 text-sm">
            <div className="flex items-center justify-between text-base-content/75">
              <span>
                Subtotal ({serverItemCount}{" "}
                {serverItemCount === 1 ? "item" : "items"})
              </span>
              <span className="font-display font-semibold text-base-content">
                {formatProductPrice(serverTotal)}
              </span>
            </div>
          </div>

          <div className="flex items-baseline justify-between border-t border-base-300 pt-4">
            <span className="text-sm font-bold text-base-content">Total</span>
            <span className="font-display text-2xl font-bold tracking-tight text-base-content">
              {formatProductPrice(serverTotal)}
            </span>
          </div>
        </>
      )}

      <button
        type="button"
        disabled={
          isCheckingOut ||
          isLoadingPreview ||
          Boolean(previewError) ||
          !preview ||
          serverItemCount === 0
        }
        onClick={handleConfirmPurchase}
        className="btn h-12 w-full gap-2 rounded-field border-0 bg-primary px-6 font-display text-sm font-bold tracking-wider text-primary-content uppercase shadow-none hover:bg-primary/85 active:scale-[0.98] disabled:bg-base-300 disabled:text-base-content/40"
      >
        {isCheckingOut ? (
          <span className="loading loading-spinner loading-sm" />
        ) : (
          <>
            <span>Confirm purchase</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </>
        )}
      </button>

      <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-base-content/60">
        <Lock className="size-3.5 shrink-0" aria-hidden="true" />
        <span>Secure payment · Free returns 30 days</span>
      </p>
    </Card>
  );
}
