import { formatMoney, formatMonth } from "@/features/garage";
import type { BuildMod } from "./types";

// Nombre que se muestra: el que escribió el usuario o el del catálogo
export function modName(mod: BuildMod) {
  return mod.name?.trim() || mod.modification_catalog.name;
}

// Categoría de la pieza (Exhaust, Suspension...)
export function modCategory(mod: BuildMod) {
  return mod.modification_catalog.category || mod.modification_catalog.name;
}

// "Invidia · $890 · Mar 2026" (solo lo que tenga)
export function modMeta(mod: BuildMod) {
  return [
    mod.brand,
    mod.price !== null && formatMoney(Number(mod.price)),
    mod.install_date && formatMonth(mod.install_date),
  ]
    .filter(Boolean)
    .join(" · ");
}

// Fecha para ordenar: la de instalación o, si no tiene, la de registro
export function modDate(mod: BuildMod) {
  return new Date(mod.install_date ?? mod.created_at).getTime();
}

// Las mejoras agrupadas por categoría, en el orden en que aparecen
export function groupByCategory(mods: BuildMod[]) {
  const groups = new Map<string, BuildMod[]>();
  for (const mod of mods) {
    const category = modCategory(mod);
    groups.set(category, [...(groups.get(category) ?? []), mod]);
  }
  return [...groups.entries()].map(([category, items]) => ({
    category,
    items,
  }));
}

// Total invertido: la suma de lo instalado
export function totalInvested(mods: BuildMod[]) {
  return mods
    .filter((mod) => mod.status === "installed")
    .reduce((total, mod) => total + (Number(mod.price) || 0), 0);
}

// Inversión de 6 meses (lo instalado en cada mes), del más viejo al más nuevo.
// Terminan en el mes actual o, si no se ha instalado nada desde entonces, en el de la última instalación
export function investmentByMonth(mods: BuildMod[], months = 6) {
  const dates = mods
    .filter((mod) => mod.status === "installed" && mod.install_date)
    .map((mod) => new Date(`${mod.install_date!.slice(0, 10)}T00:00:00`));
  const latest = dates.length
    ? new Date(Math.max(...dates.map((date) => date.getTime())))
    : null;
  const now = new Date();
  const end =
    latest &&
    latest < new Date(now.getFullYear(), now.getMonth() - (months - 1), 1)
      ? latest
      : now;
  const buckets = Array.from({ length: months }, (_, index) => {
    const date = new Date(
      end.getFullYear(),
      end.getMonth() - (months - 1 - index),
      1,
    );
    return {
      key: `${date.getFullYear()}-${date.getMonth()}`,
      label: date.toLocaleDateString("en-US", { month: "short" }),
      total: 0,
    };
  });
  for (const mod of mods) {
    if (mod.status !== "installed" || !mod.install_date) continue;
    const date = new Date(`${mod.install_date.slice(0, 10)}T00:00:00`);
    const bucket = buckets.find(
      (item) => item.key === `${date.getFullYear()}-${date.getMonth()}`,
    );
    if (bucket) bucket.total += Number(mod.price) || 0;
  }
  return buckets;
}
