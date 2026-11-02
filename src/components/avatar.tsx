import Image from "next/image";

type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";

interface AvatarProps {
  /** Nombre de la persona: se usa como texto alternativo y para las iniciales */
  name: string;
  /** Foto de la persona. Sin foto, se muestran las iniciales */
  src?: string | null;
  /** Tamaño del avatar. Por defecto, md */
  size?: AvatarSize;
}

// Medidas del Figma: 24, 32, 40, 64 y 96 píxeles
const SIZES: Record<AvatarSize, { pixels: number; box: string; text: string }> = {
  xs: { pixels: 24, box: "w-6", text: "text-xs font-medium tracking-[0.12px]" },
  sm: { pixels: 32, box: "w-8", text: "text-xs font-medium tracking-[0.12px]" },
  md: { pixels: 40, box: "w-10", text: "font-display text-[13px] leading-5 font-medium tracking-[0.52px]" },
  lg: { pixels: 64, box: "w-16", text: "font-display text-2xl leading-[30px] font-semibold" },
  xl: { pixels: 96, box: "w-24", text: "font-display text-[32px] leading-9 font-semibold" },
};

// Toma la primera letra de las dos primeras palabras: "Marco Rojas" -> "MR"
function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");
}

export default function Avatar({ name, src, size = "md" }: AvatarProps) {
  const { pixels, box, text } = SIZES[size];

  if (!src) {
    return (
      <div className="avatar avatar-placeholder">
        <div className={`${box} rounded-full bg-base-content/24 text-base-content`}>
          <span className={text}>{getInitials(name)}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="avatar">
      <div className={`${box} rounded-full`}>
        <Image src={src} alt={name} width={pixels} height={pixels} unoptimized />
      </div>
    </div>
  );
}
