import { colorToCss } from "../utils";

// Punto con el color del vehículo (Figma: Color dot). Si el color no se reconoce, no se muestra
export default function ColorDot({ color }: { color: string | null }) {
  const css = colorToCss(color);
  if (!css) return null;
  return (
    <span
      title={color ?? undefined}
      className="size-2.5 shrink-0 rounded-full border border-base-content/40"
      style={{ backgroundColor: css }}
    />
  );
}
