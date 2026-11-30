"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, EllipsisVertical, Pencil, Trash2 } from "lucide-react";
import { VehiclePhoto } from "@/features/garage";
import type { BuildMod } from "../types";
import { modCategory, modMeta, modName } from "../utils";

interface ModCardProps {
  mod: BuildMod;
  /** Solo el dueño ve el menú ⋮ */
  isOwner: boolean;
  onEdit: () => void;
  onInstall: () => void;
  onDelete: () => void;
}

const BADGE =
  "flex h-6 items-center rounded-selector px-2 text-xs leading-4 font-semibold tracking-[0.96px] uppercase";

// Figma: Card · Modification. Fotos de antes y después, estado, pieza y datos de la mejora
export default function ModCard({
  mod,
  isOwner,
  onEdit,
  onInstall,
  onDelete,
}: ModCardProps) {
  const before = mod.photos.find((photo) => photo.photo_type === "before");
  const after = mod.photos.find((photo) => photo.photo_type !== "before");
  const isInstalled = mod.status === "installed";

  return (
    <article className="glow flex flex-col rounded-box border border-white/16 bg-base-200 shadow-[0_1px_2px_rgb(0_0_0/0.6),0_4px_12px_-2px_rgb(0_0_0/0.6)]">
      {/* Antes / después lado a lado; con una sola foto, ocupa todo */}
      <div className="flex h-50 gap-2 overflow-hidden rounded-t-box">
        {before && <Photo url={before.photo_url} label="Before" />}
        {(after || !before) && (
          <Photo
            url={after?.photo_url ?? null}
            label={before ? "After" : null}
          />
        )}
      </div>

      <div className="flex flex-col gap-2 p-5">
        <div className="flex items-center gap-2">
          <span
            className={`${BADGE} ${
              isInstalled
                ? "bg-installed text-installed-content"
                : "border border-base-300 bg-neutral text-neutral-content"
            }`}
          >
            {isInstalled ? "Installed" : "Planned"}
          </span>
          <span className="text-xs leading-4 font-semibold tracking-[0.96px] text-base-content/70 uppercase">
            {modCategory(mod)}
          </span>
          <span className="flex-1" />
          {isOwner && (
            <ModMenu
              name={modName(mod)}
              isPlanned={!isInstalled}
              onEdit={onEdit}
              onInstall={onInstall}
              onDelete={onDelete}
            />
          )}
        </div>
        <h4 className="font-sans text-xl leading-7 font-semibold">
          {modName(mod)}
        </h4>
        {modMeta(mod) && (
          <p className="text-sm leading-5 text-base-content/70">
            {modMeta(mod)}
          </p>
        )}
        {mod.description && (
          <p className="line-clamp-2 text-xs leading-4 font-medium tracking-[0.12px] text-base-content/70">
            {mod.description}
          </p>
        )}
      </div>
    </article>
  );
}

function Photo({
  url,
  label,
}: {
  url: string | null;
  label: "Before" | "After" | null;
}) {
  return (
    <div className="relative min-w-0 flex-1 overflow-hidden rounded-box">
      <VehiclePhoto
        src={url}
        alt={label ? `${label} photo` : "Modification photo"}
        className="size-full"
      />
      {label === "Before" && (
        <span
          className={`${BADGE} absolute top-4 left-4 border border-base-300 bg-neutral text-neutral-content`}
        >
          Before
        </span>
      )}
      {label === "After" && (
        <span
          className={`${BADGE} absolute top-4 right-3 bg-installed text-installed-content`}
        >
          After
        </span>
      )}
    </div>
  );
}

// Menú ⋮: editar, marcar como instalada (si es planeada) y eliminar
function ModMenu({
  name,
  isPlanned,
  onEdit,
  onInstall,
  onDelete,
}: {
  name: string;
  isPlanned: boolean;
  onEdit: () => void;
  onInstall: () => void;
  onDelete: () => void;
}) {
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

  function choose(action: () => void) {
    setIsOpen(false);
    action();
  }

  const ITEM =
    "flex h-11 cursor-pointer items-center gap-3 rounded-sm px-3 text-left text-sm hover:bg-base-content/10";

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={`Options for ${name}`}
        className={`flex size-9 items-center justify-center rounded-sm transition hover:bg-base-content/10 ${isOpen ? "bg-base-content/16" : ""}`}
      >
        <EllipsisVertical className="size-5" strokeWidth={1.75} aria-hidden />
      </button>
      {isOpen && (
        <div
          role="menu"
          className="absolute top-11 right-0 z-30 flex w-56 flex-col gap-1 rounded-box border border-white/16 bg-base-200 bg-[radial-gradient(circle_at_92%_-8%,color-mix(in_oklab,var(--color-primary)_8%,transparent),transparent_55%)] p-2 shadow-[0_4px_8px_-2px_rgb(0_0_0/0.6),0_12px_28px_-4px_rgb(0_0_0/0.6)]"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => choose(onEdit)}
            className={ITEM}
          >
            <Pencil className="size-5" strokeWidth={1.75} aria-hidden />
            Edit
          </button>
          {isPlanned && (
            <button
              type="button"
              role="menuitem"
              onClick={() => choose(onInstall)}
              className={ITEM}
            >
              <CheckCircle2 className="size-5" strokeWidth={1.75} aria-hidden />
              Mark as installed
            </button>
          )}
          <hr className="border-base-300" />
          <button
            type="button"
            role="menuitem"
            onClick={() => choose(onDelete)}
            className={`${ITEM} text-error hover:bg-error/10`}
          >
            <Trash2 className="size-5" strokeWidth={1.75} aria-hidden />
            Delete
          </button>
        </div>
      )}
    </div>
  );
}
