"use client";

import { useEffect, useRef, useState } from "react";
import { EllipsisVertical, Pencil, Star, Trash2 } from "lucide-react";

interface VehicleOptionsMenuProps {
  vehicleName: string;
  /** El principal no muestra "Set as main" */
  isMain: boolean;
  onEdit: () => void;
  onSetMain: () => void;
  onDelete: () => void;
}

// Menú ⋮ de la tarjeta (Figma: Dropdown/Vehicle options → Edit, Set as main y Delete)
export default function VehicleOptionsMenu({ vehicleName, isMain, onEdit, onSetMain, onDelete }: VehicleOptionsMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Se cierra con clic afuera o Escape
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

  // Cierra el menú y ejecuta la acción
  function choose(action: () => void) {
    setIsOpen(false);
    action();
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={`Options for ${vehicleName}`}
        className={`flex size-9 cursor-pointer items-center justify-center rounded-sm transition hover:bg-base-content/10 ${isOpen ? "bg-base-content/16" : ""}`}
      >
        <EllipsisVertical className="size-5" strokeWidth={1.75} aria-hidden="true" />
      </button>

      {isOpen && (
        <div
          role="menu"
          // Sin la clase glow: en globals.css le pone position: relative y el menú dejaría de flotar.
          // El brillo rojo de la esquina (Figma) va directo en el fondo
          className="absolute top-11 right-0 z-30 flex w-56 flex-col gap-1 rounded-box border border-white/16 bg-base-200 bg-[radial-gradient(circle_at_92%_-8%,color-mix(in_oklab,var(--color-primary)_8%,transparent),transparent_55%)] p-2 shadow-[0_4px_8px_-2px_rgb(0_0_0/0.6),0_12px_28px_-4px_rgb(0_0_0/0.6)]"
        >
          <button type="button" role="menuitem" onClick={() => choose(onEdit)} className="flex h-11 cursor-pointer items-center gap-3 rounded-sm px-3 text-left text-sm hover:bg-base-content/10">
            <Pencil className="size-5" strokeWidth={1.75} aria-hidden="true" />
            Edit
          </button>
          {!isMain && (
            <button type="button" role="menuitem" onClick={() => choose(onSetMain)} className="flex h-11 cursor-pointer items-center gap-3 rounded-sm px-3 text-left text-sm hover:bg-base-content/10">
              <Star className="size-5" strokeWidth={1.75} aria-hidden="true" />
              Set as main
            </button>
          )}
          <hr className="border-base-300" />
          <button type="button" role="menuitem" onClick={() => choose(onDelete)} className="flex h-11 cursor-pointer items-center gap-3 rounded-sm px-3 text-left text-sm text-error hover:bg-error/10">
            <Trash2 className="size-5" strokeWidth={1.75} aria-hidden="true" />
            Delete
          </button>
        </div>
      )}
    </div>
  );
}
