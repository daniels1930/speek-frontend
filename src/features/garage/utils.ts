import { ALL_PAINTS, parsePaint } from "./paint";
import type { GarageVehicle } from "./types";

// "Nissan 370Z · 2019"
export function vehicleLine(vehicle: GarageVehicle) {
  return [`${vehicle.brand} ${vehicle.model}`, vehicle.year]
    .filter(Boolean)
    .join(" · ");
}

// "332 hp · Manual 6" (solo lo que exista)
export function vehicleSpecs(vehicle: GarageVehicle) {
  return [vehicle.potence, vehicle.transmission].filter(Boolean).join(" · ");
}

// Nombre que eligió el usuario; si no tiene, el modelo
export function vehicleName(vehicle: GarageVehicle) {
  return vehicle.name?.trim() || vehicle.model;
}

// Colores comunes en inglés y español → color CSS para el punto de color
const COLOR_WORDS: Record<string, string> = {
  white: "#f5f5f7",
  blanco: "#f5f5f7",
  pearl: "#f2efe6",
  black: "#0a0a0b",
  negro: "#0a0a0b",
  midnight: "#14161f",
  red: "#e5484d",
  rojo: "#e5484d",
  blue: "#3b82f6",
  azul: "#3b82f6",
  gray: "#8b8d98",
  grey: "#8b8d98",
  gris: "#8b8d98",
  silver: "#c0c4cc",
  plata: "#c0c4cc",
  green: "#22c55e",
  verde: "#22c55e",
  yellow: "#eab308",
  amarillo: "#eab308",
  orange: "#f97316",
  naranja: "#f97316",
  purple: "#a855f7",
  morado: "#a855f7",
};

// Pinturas del selector de color (Figma: palette/*). Se guardan por nombre en el vehículo
export const PAINTS = [
  { name: "Midnight Black", hex: "#0b0b0d" },
  { name: "Pearl White", hex: "#f2f2ef" },
  { name: "Silver", hex: "#bfc3c8" },
  { name: "Graphite", hex: "#3a3d42" },
  { name: "Rosso", hex: "#c8102e" },
  { name: "Miami Blue", hex: "#00a3e0" },
  { name: "Nardo Gray", hex: "#8a8d8f" },
  { name: "Giallo", hex: "#f5c400" },
] as const;

// "Pearl White" → blanco perla · "#ff0000" → tal cual · desconocido → null (no se pinta el punto)
export function colorToCss(color: string | null): string | null {
  // "Rosso · Gloss": el acabado no cambia el color
  const name = parsePaint(color)?.name;
  if (!name) return null;
  const value = name.toLowerCase();
  if (value.startsWith("#")) return value;
  // Primero el nombre exacto de una pintura (así "Miami Blue" no queda como azul genérico)
  const paint = [...ALL_PAINTS, ...PAINTS].find((p) => p.name.toLowerCase() === value);
  if (paint) return paint.hex;
  const words = value.split(/\s+/).reverse();
  const match = words.find((word) => COLOR_WORDS[word]);
  return match ? COLOR_WORDS[match] : null;
}

// "Nissan · 370Z · Z34 · 2019" (perfil del vehículo)
export function vehicleDetails(vehicle: GarageVehicle) {
  return [vehicle.brand, vehicle.model, vehicle.generation, vehicle.year]
    .filter(Boolean)
    .join(" · ");
}

// 1200 → "1,200 km"
export function formatKm(km: number) {
  return `${km.toLocaleString("en-US")} km`;
}

// 4250 → "$4,250"
export function formatMoney(amount: number) {
  return amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}

// "2026-03-14" → "Mar 2026"
export function formatMonth(date: string) {
  return new Date(
    date.length === 10 ? `${date}T00:00:00` : date,
  ).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}
