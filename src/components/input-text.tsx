"use client";

import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import { AlertIcon } from "./icons";

export interface InputTextProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Text shown above the field (can carry a red * for required) */
  label: ReactNode;
  /** Help text under the field, like "0 / 80". Hidden while there is an error */
  hint?: ReactNode;
  /** Error message. When set, the field turns red */
  error?: string;
  /** Icon on the left, like the password lock */
  icon?: ReactNode;
  /** Content on the right, like the show-password button */
  endContent?: ReactNode;
}

export default function InputText({
  label,
  hint,
  error,
  icon,
  endContent,
  id,
  type = "text",
  disabled,
  className = "",
  ...props
}: InputTextProps) {
  // Fallback id so the label and error message point to the input
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div className={`flex w-full flex-col gap-2 ${className}`}>
      <label htmlFor={inputId} className="text-sm text-base-content/80">
        {label}
      </label>

      {/* Figma: 52 px tall, base-200 fill, base-300 border; 2 px red border on error */}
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
      {!error && hint && <p className="text-xs text-base-content/70">{hint}</p>}
    </div>
  );
}
