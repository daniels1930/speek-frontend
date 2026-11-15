"use client";

import { useToastStore, type ToastType } from "@/shared/store/toast.store";

const TYPE_CLASSES: Record<ToastType, string> = {
  success: "alert-success",
  error: "alert-error",
  info: "alert-info",
  warning: "alert-warning",
};

// Muestra los avisos del store. Va una sola vez en el layout raíz
export function Toaster() {
  const toasts = useToastStore((state) => state.toasts);
  const dismiss = useToastStore((state) => state.dismiss);

  if (toasts.length === 0) return null;

  return (
    <div className="toast toast-end toast-bottom z-60">
      {toasts.map((toast) => (
        <div key={toast.id} role="status" className={`alert ${TYPE_CLASSES[toast.type]} shadow-lg`}>
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => dismiss(toast.id)}
            aria-label="Close notification"
            className="btn btn-ghost btn-xs btn-square"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
