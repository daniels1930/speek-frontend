import type { ButtonHTMLAttributes } from "react";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual style. Defaults to primary */
  variant?: ButtonVariant;
  /** Button size. Defaults to md */
  size?: ButtonSize;
  /** Shows a spinner and blocks clicks while an action runs */
  isLoading?: boolean;
  /** Stretches to the container width, as in forms */
  fullWidth?: boolean;
}

// Figma colors: white, translucent gray, and bordered with a soft fill
const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-base-content text-base-100 hover:bg-base-content/85",
  secondary: "bg-base-content/24 text-base-content hover:bg-base-content/34",
  outline: "border-base-300 bg-base-content/6 text-base-content hover:bg-base-content/16",
  // Figma Ghost: sin fondo (Cancel de los diálogos)
  ghost: "border-transparent bg-transparent text-base-content hover:bg-base-content/10",
  // Figma Danger: rojo de error para acciones destructivas (Delete)
  danger: "border-transparent bg-error text-error-content hover:bg-error/85",
};

// Figma heights: 36, 52 and 64 px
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
      // While loading it keeps its color (as in Figma) but ignores clicks
      aria-disabled={isLoading || undefined}
      className={`btn rounded-field leading-5 font-semibold tracking-[0.01em] shadow-none active:scale-[0.98] focus-visible:shadow-[0_0_0_2px_var(--color-base-100),0_0_0_4px_var(--color-primary)] focus-visible:outline-none disabled:bg-base-300 disabled:text-base-content/40 ${VARIANTS[variant]} ${SIZES[size]} ${fullWidth ? "w-full" : ""} ${isLoading ? "pointer-events-none" : ""} ${className}`}
      {...props}
    >
      {isLoading && <span className="loading loading-spinner loading-sm" />}
      {children}
    </button>
  );
}
