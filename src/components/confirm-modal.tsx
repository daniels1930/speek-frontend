"use client";

import Button from "./button";
import Modal from "./modal";

type ConfirmModalProps = {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  /** Muestra el spinner mientras corre la acción */
  isLoading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

// Confirmación antes de una acción que no se puede deshacer (eliminar, suspender…)
export function ConfirmModal({
  isOpen,
  title,
  message,
  confirmLabel = "Delete",
  isLoading = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onCancel} title={title}>
      <p className="text-base-content/80">{message}</p>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="outline" size="sm" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button size="sm" onClick={onConfirm} isLoading={isLoading} className="bg-error text-error-content hover:bg-error/85">
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
