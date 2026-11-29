"use client";

import { useState } from "react";
import { H1 } from "@/features/garage";
import type { BuildMod } from "../types";
import { groupByCategory, modDate } from "../utils";
import ModCard from "./ModCard";

type Filter = "installed" | "planned" | "history";

interface ModListProps {
  mods: BuildMod[];
  isOwner: boolean;
  onEdit: (mod: BuildMod) => void;
  onInstall: (mod: BuildMod) => void;
  onDelete: (mod: BuildMod) => void;
}

// Figma: Mod list. Filtro Installed / Planned / History; Installed y Planned van agrupadas por categoría
export default function ModList({
  mods,
  isOwner,
  onEdit,
  onInstall,
  onDelete,
}: ModListProps) {
  const installed = mods.filter((mod) => mod.status === "installed");
  const planned = mods.filter((mod) => mod.status === "planned");
  const [filter, setFilter] = useState<Filter>(
    installed.length > 0 || planned.length === 0 ? "installed" : "planned",
  );

  const filters: { id: Filter; label: string; count?: number }[] = [
    { id: "installed", label: "Installed", count: installed.length },
    { id: "planned", label: "Planned", count: planned.length },
    { id: "history", label: "History" },
  ];

  const card = (mod: BuildMod) => (
    <ModCard
      key={mod.id}
      mod={mod}
      isOwner={isOwner}
      onEdit={() => onEdit(mod)}
      onInstall={() => onInstall(mod)}
      onDelete={() => onDelete(mod)}
    />
  );
  const GRID = "grid gap-6 md:grid-cols-2 xl:grid-cols-3";

  // History: todo en orden, lo más reciente primero
  const history = [...mods].sort((a, b) => modDate(b) - modDate(a));
  const shown = filter === "installed" ? installed : planned;

  return (
    <section
      aria-labelledby="modifications"
      className="flex scroll-mt-24 flex-col gap-8"
    >
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h2 id="modifications" className={H1}>
          Modifications
        </h2>
        <div
          role="tablist"
          className="flex gap-1 rounded-field border border-base-300 bg-base-200 p-1"
        >
          {filters.map((item) => {
            const active = item.id === filter;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(item.id)}
                className={`flex h-10 items-center gap-2 rounded-selector px-4 text-[15px] leading-5 font-semibold tracking-[0.15px] transition-colors ${
                  active
                    ? "bg-base-content text-base-100"
                    : "text-base-content/70 hover:text-base-content"
                }`}
              >
                {item.label}
                {item.count !== undefined && (
                  <span
                    className={`rounded-[2px] px-1 text-xs leading-4 font-medium tracking-[0.12px] ${
                      active
                        ? "bg-base-100/16 text-base-100"
                        : "bg-base-content/24 text-base-content/70"
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </header>

      {filter === "history" ? (
        <div className={GRID}>{history.map(card)}</div>
      ) : shown.length === 0 ? (
        <p className="rounded-box border border-dashed border-base-300 p-10 text-center text-sm text-base-content/70">
          {filter === "installed"
            ? "Nothing installed yet."
            : "No planned modifications."}
        </p>
      ) : (
        // Las tarjetas fluyen en 3 columnas; el nombre de la categoría va sobre la primera de cada grupo
        // (Figma: Groups en fila), así varios grupos comparten fila y no queda espacio vacío
        <div className={`${GRID} gap-y-10`}>
          {groupByCategory(shown).flatMap((group) =>
            group.items.map((mod, index) => (
              <div
                key={mod.id}
                id={
                  index === 0
                    ? `mods-${group.category.toLowerCase().replace(/\W+/g, "-")}`
                    : undefined
                }
                className="flex scroll-mt-24 flex-col gap-4"
              >
                <h3
                  aria-hidden={index > 0}
                  className={`font-sans text-xl leading-7 font-semibold ${index > 0 ? "invisible max-md:hidden" : ""}`}
                >
                  {group.category}
                </h3>
                {card(mod)}
              </div>
            )),
          )}
        </div>
      )}
    </section>
  );
}
