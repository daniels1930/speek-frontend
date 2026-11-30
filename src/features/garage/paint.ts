// Pinturas y acabados del Figma (variables palette/* y finish/*).
// En el vehículo se guarda como texto "Nombre · Acabado" (ej. "Rosso · Gloss"); un color propio es "#hex · Acabado"

export interface Paint {
  name: string;
  hex: string;
}

export const PAINT_GROUPS: { label: string; paints: Paint[] }[] = [
  {
    label: "Classics",
    paints: [
      { name: "Midnight Black", hex: "#0b0b0d" },
      { name: "Pearl White", hex: "#f2f2ef" },
      { name: "Silver", hex: "#bfc3c8" },
      { name: "Graphite", hex: "#3a3d42" },
    ],
  },
  {
    label: "Reds & oranges",
    paints: [
      { name: "Rosso", hex: "#c8102e" },
      { name: "Candy Red", hex: "#e11d2a" },
      { name: "Burnt Orange", hex: "#d2561e" },
    ],
  },
  {
    label: "Blues & greens",
    paints: [
      { name: "Nardo Gray", hex: "#8a8d8f" },
      { name: "Miami Blue", hex: "#00a3e0" },
      { name: "British Green", hex: "#1f4d3a" },
      { name: "Mantis Green", hex: "#6fbe44" },
    ],
  },
  {
    label: "Bold",
    paints: [
      { name: "Lime", hex: "#c6f432" },
      { name: "Giallo", hex: "#f5c400" },
      { name: "Purple", hex: "#6b3fa0" },
      { name: "Pink", hex: "#e8508e" },
    ],
  },
];

export const ALL_PAINTS: Paint[] = PAINT_GROUPS.flatMap(
  (group) => group.paints,
);

export const FINISHES = ["Gloss", "Matte", "Metallic", "Satin"] as const;
export type Finish = (typeof FINISHES)[number];

// "Rosso · Matte" → { name: "Rosso", finish: "Matte" }; sin acabado se toma Gloss
export function parsePaint(
  color: string | null,
): { name: string; finish: Finish } | null {
  if (!color?.trim()) return null;
  const [name, finish] = color.split("·").map((part) => part.trim());
  const known = FINISHES.find(
    (item) => item.toLowerCase() === finish?.toLowerCase(),
  );
  return { name, finish: known ?? "Gloss" };
}

export function formatPaint(name: string, finish: Finish) {
  return `${name} · ${finish}`;
}

// Cómo se ve cada acabado en el modelo 3D
export const FINISH_MATERIAL: Record<
  Finish,
  { roughness: number; metalness: number; clearcoat: number }
> = {
  Gloss: { roughness: 0.3, metalness: 0.4, clearcoat: 1 },
  Matte: { roughness: 0.85, metalness: 0.1, clearcoat: 0 },
  Metallic: { roughness: 0.35, metalness: 0.85, clearcoat: 0.6 },
  Satin: { roughness: 0.55, metalness: 0.3, clearcoat: 0.2 },
};
