"use client";

import { useEffect, useId, type ReactNode } from "react";
import { Info, TriangleAlert } from "lucide-react";
import { Button } from "@/components";

type AdminModalProps = {
  isOpen: boolean;
  tone: "danger" | "warning" | "info";
  title: string;
  description: ReactNode;
  children?: ReactNode;
  confirmLabel: string;
  confirmIcon?: ReactNode;
  confirmDisabled?: boolean;
  isLoading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

const TONES = {
  danger: { icon: TriangleAlert, circle: "bg-error text-error-content", button: "danger" as const },
  warning: { icon: TriangleAlert, circle: "bg-warning text-warning-content", button: "primary" as const },
  info: { icon: Info, circle: "bg-info text-info-content", button: "primary" as const },
};

// Figma "Modales administrativos": icon, title, text, optional content and Cancelar / confirm buttons
export default function AdminModal({
  isOpen,
  tone,
  title,
  description,
  children,
  confirmLabel,
  confirmIcon,
  confirmDisabled = false,
  isLoading = false,
  onConfirm,
  onCancel,
}: AdminModalProps) {
  const titleId = useId();
  const { icon: Icon, circle, button } = TONES[tone];

  useEffect(() => {
    if (!isOpen) return;
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape" && !isLoading) onCancel();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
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
        className="glow w-full overflow-hidden rounded-t-box border border-white/16 bg-base-200 shadow-[0_32px_64px_-8px_rgb(0_0_0/0.6)] sm:max-w-136 sm:rounded-box"
      >
        <div className="flex flex-col gap-3 p-6">
          <span className={`flex size-12 items-center justify-center rounded-full ${circle}`}>
            <Icon aria-hidden size={22} />
          </span>
          <h2 id={titleId} className="font-display text-2xl leading-tight font-semibold">
            {title}
          </h2>
          <div className="leading-6 text-base-content/75">{description}</div>
          {children}
        </div>
        <div className="flex items-center justify-end gap-3 border-t border-base-300 px-6 py-5">
          <Button variant="ghost" onClick={onCancel} disabled={isLoading}>
            Cancelar
          </Button>
          <Button variant={button} onClick={onConfirm} isLoading={isLoading} disabled={confirmDisabled}>
            {!isLoading && confirmIcon}
            {confirmLabel}
          </Button>
        </div>
      </section>
    </div>
  );
}
