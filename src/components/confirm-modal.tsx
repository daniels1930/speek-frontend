"use client";

import { useEffect, useId, type ReactNode } from "react";
import { Trash2, TriangleAlert } from "lucide-react";
import Button from "./button";

type ConfirmModalProps = {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  /** Ícono del círculo rojo (por defecto, el triángulo de alerta) */
  icon?: ReactNode;
  /** Muestra el spinner mientras corre la acción */
  isLoading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

// Confirmación antes de una acción que no se puede deshacer (Figma: Modal · Delete vehicle)
export function ConfirmModal({
  isOpen,
  title,
  message,
  confirmLabel = "Delete",
  icon,
  isLoading = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const titleId = useId();

  // Escape cierra el diálogo (si no está borrando)
  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isLoading) onCancel();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isLoading, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isLoading) onCancel();
      }}
    >
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="glow w-full overflow-hidden rounded-t-box border border-white/16 bg-base-200 shadow-[0_8px_16px_-4px_rgb(0_0_0/0.6),0_32px_64px_-8px_rgb(0_0_0/0.6)] sm:max-w-110 sm:rounded-box"
      >
        <div className="flex flex-col items-start gap-3 p-6">
          <span className="flex rounded-full bg-error p-3 text-error-content">
            {icon ?? <TriangleAlert className="size-6" strokeWidth={2} aria-hidden="true" />}
          </span>
          <h2 id={titleId} className="font-display text-2xl leading-[30px] font-semibold">
            {title}
          </h2>
          <p className="leading-6 text-base-content/70">{message}</p>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-base-300 px-6 py-5">
          <Button variant="ghost" onClick={onCancel} disabled={isLoading}>
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm} isLoading={isLoading}>
            {!isLoading && <Trash2 className="size-4" strokeWidth={1.5} aria-hidden="true" />}
            {confirmLabel}
          </Button>
        </div>
      </section>
    </div>
  );
}
