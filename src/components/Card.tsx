import type { ReactNode } from "react";

type CardProps = {
  children: ReactNode;
  className?: string;
};

export function Card({ children, className = "" }: CardProps) {
  return (
    <div
      className={`overflow-hidden rounded-xl border border-base-300 bg-base-200 ${className}`}
    >
      {children}
    </div>
  );
}