"use client";

import { useEffect, useId, useRef, useState } from "react";
import { BellOff, MoreVertical, Pencil, RotateCcw, Trash2 } from "lucide-react";
import type { AdminUser, UserAction } from "../types";

type UserActionsMenuProps = {
  user: AdminUser;
  /** My own account: every action is disabled (Figma "Protección de la propia cuenta") */
  isSelf: boolean;
  onAction: (action: UserAction, user: AdminUser) => void;
};

// Three-dots menu of each user row
export default function UserActionsMenu({ user, isSelf, onAction }: UserActionsMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  // Closes on outside click or Escape
  useEffect(() => {
    if (!isOpen) return;
    function handleClick(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setIsOpen(false);
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [isOpen]);

  function choose(action: UserAction) {
    setIsOpen(false);
    onAction(action, user);
  }

  const isSuspended = user.status === "suspended";
  const items: { action: UserAction; label: string; icon: typeof BellOff; danger?: boolean }[] = [
    isSuspended
      ? { action: "reactivate", label: "Reactivar", icon: RotateCcw }
      : { action: "suspend", label: "Suspender", icon: BellOff },
    { action: "role", label: "Cambiar rol", icon: Pencil },
    { action: "delete", label: "Eliminar", icon: Trash2, danger: true },
  ];

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        aria-label={`Acciones para @${user.username}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={menuId}
        onClick={() => setIsOpen((open) => !open)}
        className="flex size-9 cursor-pointer items-center justify-center rounded-field hover:bg-base-300"
      >
        <MoreVertical aria-hidden size={18} />
      </button>

      {isOpen && (
        <div
          id={menuId}
          role="menu"
          className="absolute top-full right-0 z-30 mt-1 w-64 rounded-box border border-white/12 bg-base-200 p-2 shadow-[0_24px_48px_rgb(0_0_0/0.5)]"
        >
          <p className="px-2 py-1.5 text-[11px] font-semibold tracking-[0.12em] text-base-content/70 uppercase">
            {isSelf ? `Tu cuenta · @${user.username}` : `@${user.username}`}
          </p>
          {items.map((item) => (
            <button
              key={item.action}
              type="button"
              role="menuitem"
              disabled={isSelf}
              onClick={() => choose(item.action)}
              className={`flex w-full cursor-pointer items-center gap-3 rounded-field px-2 py-2.5 text-left text-sm hover:bg-base-300 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent ${
                item.danger ? "text-error" : ""
              }`}
            >
              <item.icon aria-hidden size={18} />
              {item.label}
            </button>
          ))}
          {isSelf && (
            <p className="mt-1 rounded-field bg-base-300 px-3 py-2 text-xs">No puedes realizar esta acción sobre tu propia cuenta</p>
          )}
        </div>
      )}
    </div>
  );
}
