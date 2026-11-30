import { ArrowRight, Plus, X } from "lucide-react";
import { formatMoney, formatMonth } from "@/features/garage";
import type { BuildMod } from "../types";
import { modName } from "../utils";

interface SelectedPartProps {
  category: string;
  mods: BuildMod[];
  onClose: () => void;
  onViewDetails: () => void;
  /** Solo el dueño: agregar una mejora en esta pieza */
  onAdd?: () => void;
}

// Figma: Selected part. Las mejoras de la pieza que se tocó en el visor
export default function SelectedPart({
  category,
  mods,
  onClose,
  onViewDetails,
  onAdd,
}: SelectedPartProps) {
  return (
    <section
      aria-label={`${category} mods`}
      className="flex flex-col gap-4 rounded-box border border-white/16 bg-base-content/6 p-5 backdrop-blur-md"
    >
      <header className="flex items-start">
        <div className="flex flex-1 flex-col">
          <p className="text-xs leading-4 font-semibold tracking-[0.96px] text-base-content/70 uppercase">
            Selected part
          </p>
          <h3 className="font-display text-2xl leading-[30px] font-semibold uppercase">
            {category}
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close part"
          className="flex size-9 items-center justify-center rounded-selector hover:bg-base-content/10"
        >
          <X size={20} strokeWidth={1.75} aria-hidden />
        </button>
      </header>

      {mods.length === 0 && (
        <p className="rounded-field border border-dashed border-base-300 px-4 py-5 text-center text-sm leading-5 text-base-content/70">
          No modifications on this part yet.
        </p>
      )}
      <ul className="flex max-h-60 flex-col gap-3 overflow-y-auto empty:hidden">
        {mods.map((mod) => {
          const installed = mod.status === "installed";
          const meta = [
            mod.brand,
            mod.install_date && formatMonth(mod.install_date),
          ]
            .filter(Boolean)
            .join(" · ");
          return (
            // Figma: Part mod row. La barra de la izquierda marca el estado
            <li
              key={mod.id}
              className="relative flex items-center gap-3 overflow-hidden rounded-field border border-base-300 bg-base-200 p-3"
            >
              <span
                aria-hidden
                className={`absolute inset-y-0 left-0 w-[3px] ${installed ? "bg-installed" : "bg-planned"}`}
              />
              <div className="flex min-w-0 flex-1 flex-col">
                <p
                  className={`truncate text-sm leading-5 font-semibold tracking-[0.14px] ${installed ? "" : "text-base-content/70"}`}
                >
                  {modName(mod)}
                </p>
                {meta && (
                  <p className="truncate text-xs leading-4 font-medium tracking-[0.12px] text-base-content/70">
                    {meta}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                {mod.price !== null && (
                  <p className="text-sm leading-5 font-semibold tracking-[0.14px]">
                    {formatMoney(Number(mod.price))}
                  </p>
                )}
                {installed ? (
                  <span className="flex h-6 items-center rounded-selector bg-installed px-2 text-xs leading-4 font-semibold tracking-[0.96px] text-installed-content uppercase">
                    Installed
                  </span>
                ) : (
                  <span className="flex h-6 items-center gap-1 rounded-selector border border-planned px-2 text-xs leading-4 font-semibold tracking-[0.96px] uppercase">
                    <span
                      aria-hidden
                      className="size-1.5 rounded-full bg-planned"
                    />
                    Planned
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <div className="flex gap-2">
        {mods.length > 0 && (
          <button
            type="button"
            onClick={onViewDetails}
            className="flex h-9 flex-1 items-center justify-center gap-2 rounded-selector border border-base-300 bg-base-content/6 px-3 text-sm leading-5 font-semibold tracking-[0.14px] transition-colors hover:bg-base-content/16"
          >
            View details
            <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
          </button>
        )}
        {onAdd && (
          <button
            type="button"
            onClick={onAdd}
            className="flex h-9 flex-1 items-center justify-center gap-2 rounded-selector bg-base-content px-3 text-sm leading-5 font-semibold tracking-[0.14px] text-base-100 transition-opacity hover:opacity-85"
          >
            <Plus size={16} strokeWidth={1.5} aria-hidden />
            Add here
          </button>
        )}
      </div>
    </section>
  );
}
