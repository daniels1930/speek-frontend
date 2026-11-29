import { Heart } from "lucide-react";

interface SaveHeartProps {
  saved: boolean;
  onClick: () => void;
  /** Nombre del vehículo para el lector de pantalla */
  label: string;
  size?: "md" | "lg";
  disabled?: boolean;
}

// Figma: Save button. Botón redondo semitransparente; guardado = corazón relleno primary
export default function SaveHeart({
  saved,
  onClick,
  label,
  size = "md",
  disabled,
}: SaveHeartProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={saved}
      aria-label={
        saved
          ? `Remove ${label} from your Dream Garage`
          : `Save ${label} to your Dream Garage`
      }
      className={`relative z-10 flex shrink-0 items-center justify-center rounded-full border border-base-content/30 bg-black/70 backdrop-blur-[6px] transition hover:border-base-content/60 active:scale-95 disabled:opacity-60 ${
        size === "lg" ? "size-12" : "size-10"
      }`}
    >
      <Heart
        size={20}
        strokeWidth={1.75}
        aria-hidden
        className={`transition-transform duration-300 ${saved ? "scale-110 fill-primary text-primary" : "text-base-content"}`}
      />
    </button>
  );
}
