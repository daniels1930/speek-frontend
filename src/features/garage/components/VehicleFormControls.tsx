"use client";

import { useId, type ReactNode, type SelectHTMLAttributes } from "react";
import { Car, Minus, Motorbike, Plus } from "lucide-react";
import { AlertIcon } from "@/components/icons";
import { formatPaint, parsePaint } from "../paint";
import { PAINTS } from "../utils";
import type { VehicleType } from "../types";

// Label con el * rojo de los campos obligatorios
export function RequiredLabel({ children }: { children: ReactNode }) {
  return (
    <>
      {children} <span className="text-primary">*</span>
    </>
  );
}

// Figma: Vehicle type. Control segmentado Car / Motorcycle (360 px)
export function VehicleTypeSwitch({
  value,
  onChange,
}: {
  value: VehicleType;
  onChange: (type: VehicleType) => void;
}) {
  const options = [
    { type: "carro" as const, label: "Car", Icon: Car },
    { type: "moto" as const, label: "Motorcycle", Icon: Motorbike },
  ];

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm text-base-content/80">
        <RequiredLabel>Vehicle type</RequiredLabel>
      </legend>
      <div className="grid w-full max-w-90 grid-cols-2 rounded-field bg-base-300 p-1">
        {options.map(({ type, label, Icon }) => {
          const selected = value === type;
          return (
            <label
              key={type}
              className={`flex h-11 cursor-pointer items-center justify-center gap-2 rounded-field border text-sm leading-5 font-semibold transition-colors has-focus-visible:shadow-[0_0_0_2px_var(--color-primary)] ${
                selected
                  ? "border-primary bg-primary/12 text-base-content"
                  : "border-transparent text-base-content/70 hover:text-base-content"
              }`}
            >
              <input
                type="radio"
                name="vehicle-type"
                value={type}
                checked={selected}
                onChange={() => onChange(type)}
                className="sr-only"
              />
              <Icon size={16} strokeWidth={1.5} aria-hidden />
              {label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: ReactNode;
  placeholder: string;
  options: string[];
}

// Lista desplegable con el mismo estilo de InputText (52 px, base-200, borde base-300)
export function SelectField({
  label,
  placeholder,
  options,
  value,
  className = "",
  ...props
}: SelectFieldProps) {
  const id = useId();
  return (
    <div className={`flex w-full flex-col gap-2 ${className}`}>
      <label htmlFor={id} className="text-sm text-base-content/80">
        {label}
      </label>
      <select
        id={id}
        value={value}
        className={`select h-13 w-full rounded-field border-base-300 bg-base-200 px-4 text-base shadow-none focus:border-primary focus:outline-none ${
          value ? "text-base-content" : "text-base-content/50"
        }`}
        {...props}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option} value={option} className="text-base-content">
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

// Botones − / + dentro del campo (Year y Mileage)
export function Stepper({
  label,
  onStep,
}: {
  label: string;
  onStep: (direction: 1 | -1) => void;
}) {
  const button =
    "flex size-6 items-center justify-center rounded-selector bg-base-content/24 text-base-content transition-colors hover:bg-base-content/34";
  return (
    <span className="flex shrink-0 items-center gap-1">
      <button
        type="button"
        className={button}
        aria-label={`Decrease ${label}`}
        onClick={() => onStep(-1)}
      >
        <Minus size={16} strokeWidth={1.5} aria-hidden />
      </button>
      <button
        type="button"
        className={button}
        aria-label={`Increase ${label}`}
        onClick={() => onStep(1)}
      >
        <Plus size={16} strokeWidth={1.5} aria-hidden />
      </button>
    </span>
  );
}

// Figma: fila de Specs. Caja de 44 px con el ícono rojo al lado del campo
export function SpecField({
  icon,
  children,
}: {
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex items-end gap-3">
      <span className="mb-1 flex size-11 shrink-0 items-center justify-center rounded-field bg-base-300 text-primary">
        {icon}
      </span>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

// Figma: Paint picker. 8 pinturas + una personalizada; se guarda "Nombre · Acabado" (o "#hex · Acabado")
export function PaintPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (color: string) => void;
}) {
  const customId = useId();
  // El acabado se elige en el Build; aquí se conserva el que tenga
  const parsed = parsePaint(value);
  const name = parsed?.name ?? "";
  const finish = parsed?.finish ?? "Gloss";
  const paint = PAINTS.find((p) => p.name === name);
  const isCustom = Boolean(name) && !paint;
  const ring = "ring-2 ring-base-content ring-offset-2 ring-offset-base-200";

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-2 text-sm text-base-content/80">Color</legend>
      <div className="flex flex-wrap items-center gap-3">
        {PAINTS.map((p) => {
          const selected = p.name === name;
          return (
            <button
              key={p.name}
              type="button"
              title={p.name}
              aria-label={p.name}
              aria-pressed={selected}
              // Clic en la pintura elegida la quita (el color es opcional)
              onClick={() =>
                onChange(selected ? "" : formatPaint(p.name, finish))
              }
              style={{ backgroundColor: p.hex }}
              className={`size-10.5 rounded-full border border-white/16 transition-transform hover:scale-105 ${selected ? ring : ""}`}
            />
          );
        })}

        {/* Color personalizado con el selector del navegador */}
        <label
          htmlFor={customId}
          title="Custom color"
          style={isCustom ? { backgroundColor: name } : undefined}
          className={`relative flex size-10.5 cursor-pointer items-center justify-center rounded-full border border-dashed border-base-content/70 transition-transform hover:scale-105 has-focus-visible:shadow-[0_0_0_2px_var(--color-primary)] ${
            isCustom ? `border-solid ${ring}` : ""
          }`}
        >
          {!isCustom && <Plus size={20} strokeWidth={1.75} aria-hidden />}
          <span className="sr-only">Custom color</span>
          <input
            id={customId}
            type="color"
            value={isCustom ? name : "#e8001c"}
            onChange={(event) =>
              onChange(formatPaint(event.target.value, finish))
            }
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
        </label>
      </div>

      <div className="flex flex-col gap-1">
        <p className="text-base leading-6">
          {paint
            ? paint.name
            : isCustom
              ? `Custom ${name.toUpperCase()}`
              : "Pick a color"}
          <span className="text-base-content/70"> · {finish}</span>
        </p>
        <p className="text-xs text-base-content/70">
          This will be your car&apos;s color in 3D. You can fine-tune it later
          in your build.
        </p>
      </div>
    </fieldset>
  );
}

// Área de texto con contador (Figma: Description · 0 / 500)
export function TextAreaField({
  label,
  value,
  max,
  error,
  placeholder,
  onChange,
}: {
  label: string;
  value: string;
  max: number;
  error?: string;
  placeholder: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm text-base-content/80">
        {label}
      </label>
      <div
        className={`flex flex-col rounded-field border bg-base-200 px-4 py-3 focus-within:border-primary ${
          error ? "border-2 border-error" : "border-base-300"
        }`}
      >
        <textarea
          id={id}
          value={value}
          rows={4}
          maxLength={max}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          onChange={(event) => onChange(event.target.value)}
          className="w-full resize-none bg-transparent text-base leading-6 outline-none placeholder:text-base-content/50"
        />
        <span className="self-end text-xs text-base-content/70">
          {value.length} / {max}
        </span>
      </div>
      {error && (
        <p className="flex items-center gap-1.5 text-xs text-error">
          <AlertIcon size={14} className="shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}
