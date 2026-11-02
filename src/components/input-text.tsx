"use client";

import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import { AlertIcon } from "./icons";

export interface InputTextProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Texto que va encima del campo */
  label: string;
  /** Mensaje de error. Si existe, el campo se pone rojo */
  error?: string;
  /** Ícono a la izquierda, como el candado de la contraseña */
  icon?: ReactNode;
  /** Contenido a la derecha, como el botón para mostrar la contraseña */
  endContent?: ReactNode;
}

export default function InputText({
  label,
  error,
  icon,
  endContent,
  id,
  type = "text",
  disabled,
  className = "",
  ...props
}: InputTextProps) {
  // Si no llega un id, se crea uno para unir la etiqueta y el mensaje con el campo
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div className={`flex w-full flex-col gap-2 ${className}`}>
      <label htmlFor={inputId} className="text-sm text-base-content/80">
        {label}
      </label>

      {/* Medidas del Figma: 52 de alto, fondo base-200 y borde base-300; con error, borde rojo de 2 */}
      <div
        className={`input h-13 w-full gap-3 rounded-field bg-base-200 px-4 text-base shadow-none focus-within:outline-none ${
          error ? "border-2 border-error" : "border-base-300 focus-within:border-primary"
        } ${disabled ? "bg-base-300 text-base-content/40" : "text-base-content"}`}
      >
        {icon && <span className="text-base-content/70">{icon}</span>}
        <input
          id={inputId}
          type={type}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className="grow placeholder:text-base-content/50"
          {...props}
        />
        {endContent}
        {error && <AlertIcon className="shrink-0 text-error" />}
      </div>

      {error && (
        <p id={errorId} className="flex items-center gap-1.5 text-xs text-error">
          <AlertIcon size={14} className="shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}
