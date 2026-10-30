import Image from "next/image";

type AvatarSize = "sm" | "md" | "lg";

interface AvatarProps {
  /** Nombre de la persona: se usa como texto alternativo y para las iniciales */
  name: string;
  /** Foto de la persona. Sin foto, se muestran las iniciales */
  src?: string | null;
  /** Tamaño del avatar. Por defecto, md */
  size?: AvatarSize;
}

const SIZES: Record<AvatarSize, { pixels: number; box: string; text: string }> = {
  sm: { pixels: 32, box: "w-8", text: "text-xs" },
  md: { pixels: 48, box: "w-12", text: "text-base" },
  lg: { pixels: 64, box: "w-16", text: "text-xl" },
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
        <div className={`${box} rounded-full bg-neutral text-neutral-content`}>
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
