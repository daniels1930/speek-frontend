import type { ReactNode } from "react";

export type BadgeColor =
  | "neutral"
  | "primary"
  | "secondary"
  | "accent"
  | "info"
  | "success"
  | "warning"
  | "error"
  | "outline";

export type BadgeSize = "xs" | "sm" | "md" | "lg";

type BadgeProps = {
  children: ReactNode;
  color?: BadgeColor;
  size?: BadgeSize;
  className?: string;
};

const colorClasses: Record<BadgeColor, string> = {
  neutral: "badge-neutral",
  primary: "badge-primary",
  secondary: "badge-secondary",
  accent: "badge-accent",
  info: "badge-info",
  success: "badge-success",
  warning: "badge-warning",
  error: "badge-error",
  outline: "badge-outline",
};

const sizeClasses: Record<BadgeSize, string> = {
  xs: "badge-xs",
  sm: "badge-sm",
  md: "badge-md",
  lg: "badge-lg",
};

export default function Badge({
  children,
  color = "neutral",
  size = "md",
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`badge ${colorClasses[color]} ${sizeClasses[size]} ${className}`}
    >
      {children}
    </span>
  );
}