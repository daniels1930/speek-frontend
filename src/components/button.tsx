import type { ButtonHTMLAttributes } from "react";

type ButtonVariant = "primary" | "secondary" | "outline";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Estilo del botón. Por defecto, primary */
  variant?: ButtonVariant;
  /** Tamaño del botón. Por defecto, md */
  size?: ButtonSize;
  /** Muestra un spinner y evita más clics mientras termina una acción */
  isLoading?: boolean;
  /** Ocupa todo el ancho del contenedor, como en los formularios */
  fullWidth?: boolean;
}

// Colores del Figma: blanco sobre fondo oscuro, gris translúcido y borde con fondo suave
const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-base-content text-base-100 hover:bg-base-content/85",
  secondary: "bg-base-content/24 text-base-content hover:bg-base-content/34",
  outline: "border-base-300 bg-base-content/6 text-base-content hover:bg-base-content/16",
};

// Alturas del Figma: 36, 52 y 64 píxeles
const SIZES: Record<ButtonSize, string> = {
  sm: "h-9 px-3 text-sm",
  md: "h-13 px-5 text-[15px]",
  lg: "h-16 px-6 text-[17px]",
};

export default function Button({
  variant = "primary",
  size = "md",
  isLoading = false,
  fullWidth = false,
  disabled,
  type = "button",
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      aria-busy={isLoading}
      // Mientras carga conserva su color, como en el Figma, pero no recibe más clics
      aria-disabled={isLoading || undefined}
      className={`btn rounded-field leading-5 font-semibold tracking-[0.01em] shadow-none active:scale-[0.98] focus-visible:shadow-[0_0_0_2px_var(--color-base-100),0_0_0_4px_var(--color-primary)] focus-visible:outline-none disabled:bg-base-300 disabled:text-base-content/40 ${VARIANTS[variant]} ${SIZES[size]} ${fullWidth ? "w-full" : ""} ${isLoading ? "pointer-events-none" : ""} ${className}`}
      {...props}
    >
      {isLoading && <span className="loading loading-spinner loading-sm" />}
      {children}
    </button>
  );
}
