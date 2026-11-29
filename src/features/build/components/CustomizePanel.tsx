"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Car, ChevronDown, Lock, Motorbike, Plus } from "lucide-react";
import {
  FINISHES,
  PAINT_GROUPS,
  colorToCss,
  formatPaint,
  parsePaint,
  type Finish,
  type VehicleProfile,
} from "@/features/garage";

interface CustomizePanelProps {
  vehicle: VehicleProfile;
  isOwner: boolean;
  onChange: (color: string) => Promise<void>;
}

const LABEL =
  "text-xs leading-4 font-semibold tracking-[0.96px] text-base-content/70 uppercase";
const RECENT_KEY = "speek:recent-paints";

// Últimas pinturas que eligió este usuario (solo en su navegador; si no se puede leer, queda vacío)
function readRecent(): string[] {
  try {
    const saved = JSON.parse(window.localStorage.getItem(RECENT_KEY) ?? "[]");
    return Array.isArray(saved)
      ? saved.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}
function saveRecent(names: string[]) {
  try {
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(names));
  } catch {
    // sin almacenamiento: no pasa nada, solo no se recuerdan
  }
}

// Figma: Customize panel. Cerrado: pastilla con la pintura, el acabado y la carrocería.
// Al pasar el mouse (o tocarlo) se abre con las pinturas y el acabado. La carrocería no va aquí:
// se define al crear o editar el vehículo (el ícono de la barra solo la muestra)
// El visitante lo ve en solo lectura ("Set by owner")
export default function CustomizePanel({
  vehicle,
  isOwner,
  onChange,
}: CustomizePanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [saving, setSaving] = useState<string | null>(null);
  const [recent, setRecent] = useState<string[]>([]);
  const customTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Alto de la barra y del contenido: el panel anima su alto entre los dos
  const barRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [barHeight, setBarHeight] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);

  useLayoutEffect(() => {
    const bar = barRef.current;
    const content = contentRef.current;
    if (!bar || !content) return;
    const observer = new ResizeObserver(() => {
      setBarHeight(bar.offsetHeight);
      setContentHeight(content.offsetHeight);
    });
    observer.observe(bar);
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  const paint = parsePaint(vehicle.color);
  const name = paint?.name ?? "Original paint";
  const finish: Finish = paint?.finish ?? "Gloss";
  const css = colorToCss(vehicle.color);
  const isMoto = vehicle.type === "moto";
  const BodyIcon = isMoto ? Motorbike : Car;

  // Al abrir se leen las pinturas recientes del navegador
  function open() {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setRecent(readRecent());
    setIsOpen(true);
  }
  // Se cierra un instante después de salir, así no parpadea si el mouse pasa por el borde
  function closeSoon() {
    closeTimer.current = setTimeout(() => setIsOpen(false), 250);
  }

  async function save(nextName: string, nextFinish: Finish) {
    const value = formatPaint(nextName, nextFinish);
    if (value === vehicle.color) return;
    setSaving(`${nextName}|${nextFinish}`);
    try {
      await onChange(value);
      if (nextName !== paint?.name) {
        const next = [
          nextName,
          ...readRecent().filter((item) => item !== nextName),
        ].slice(0, 5);
        saveRecent(next);
        setRecent(next);
      }
    } catch {
      // el aviso de error ya lo muestra quien guarda
    } finally {
      setSaving(null);
    }
  }

  const swatch = (size: string) => (
    <span
      aria-hidden
      className={`${size} shrink-0 rounded-full border-2 border-primary p-0.5`}
    >
      <span
        className="block size-full rounded-full"
        style={{ background: css ?? "var(--color-base-300)" }}
      />
    </span>
  );

  const pill = (
    <>
      {swatch("size-10.5")}
      <span className="flex min-w-0 flex-col text-left">
        <span className={LABEL}>Customize</span>
        <span className="truncate text-[15px] leading-5 font-semibold tracking-[0.15px]">
          {name} <span className="text-base-content/70">· {finish}</span>
        </span>
      </span>
      <span aria-hidden className="h-7 w-px bg-base-300" />
      <BodyIcon size={22} strokeWidth={1.5} aria-hidden />
    </>
  );

  const box =
    "rounded-box border border-white/16 bg-base-200/90 backdrop-blur-md";

  // Secciones del panel abierto: entran una detrás de otra (referencia: CardNav de React Bits)
  const sections: React.ReactNode[] = [];
  if (!isOwner) {
    sections.push(
      <div className="flex flex-col gap-2">
        <p className="text-sm leading-5 text-base-content/80">Paint</p>
        <p className="flex items-center gap-2 font-display text-xl font-semibold">
          {swatch("size-9")}
          {name} <span className="text-base-content/70">· {finish}</span>
        </p>
      </div>,
    );
  } else {
    for (const group of PAINT_GROUPS) {
      sections.push(
        <PaintRow label={group.label}>
          {group.paints.map((item) => (
            <Swatch
              key={item.name}
              name={item.name}
              hex={item.hex}
              selected={item.name === paint?.name}
              saving={saving === `${item.name}|${finish}`}
              disabled={saving !== null}
              onClick={() => save(item.name, finish)}
            />
          ))}
          {group.label === "Bold" && (
            // Color propio: se guarda como #hex cuando el usuario deja de mover el selector
            <label
              title="Custom color"
              className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-dashed border-base-content/70 hover:bg-base-content/10"
            >
              <Plus size={14} strokeWidth={1.75} aria-hidden />
              <span className="sr-only">Custom color</span>
              <input
                type="color"
                className="sr-only"
                defaultValue={css ?? "#e8001c"}
                onChange={(event) => {
                  const value = event.target.value;
                  if (customTimer.current) clearTimeout(customTimer.current);
                  customTimer.current = setTimeout(
                    () => save(value, finish),
                    600,
                  );
                }}
              />
            </label>
          )}
        </PaintRow>,
      );
    }
    if (recent.length > 0) {
      sections.push(
        <PaintRow label="Recent">
          {recent.map((item) => (
            <Swatch
              key={item}
              name={item}
              hex={colorToCss(item) ?? "var(--color-base-300)"}
              selected={item === paint?.name}
              saving={saving === `${item}|${finish}`}
              disabled={saving !== null}
              onClick={() => save(item, finish)}
            />
          ))}
        </PaintRow>,
      );
    }
    sections.push(
      <div className="flex flex-col gap-2">
        <p className={LABEL}>Finish</p>
        <div className="grid grid-cols-4 gap-1 rounded-field border border-base-300 bg-base-100 p-1">
          {FINISHES.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={item === finish}
              disabled={saving !== null || !paint}
              onClick={() => paint && save(paint.name, item)}
              className={`h-8 rounded-selector text-xs leading-4 font-semibold transition-colors disabled:opacity-60 ${
                item === finish
                  ? "border border-primary bg-primary/12"
                  : "text-base-content/80 hover:bg-base-content/10"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>,
      <p className="font-display text-xl leading-7 font-semibold">
        {name} <span className="text-base-content/70">· {finish}</span>
      </p>,
    );
  }

  return (
    <div
      className="w-[min(288px,calc(100vw-4rem))]"
      // Con mouse se abre al pasar por encima; en el celular, al tocar la barra
      onPointerEnter={(event) => event.pointerType === "mouse" && open()}
      onPointerLeave={(event) => event.pointerType === "mouse" && closeSoon()}
    >
      {/* El panel crece hacia abajo con un leve rebote; la barra de arriba no se mueve */}
      <div
        className={`overflow-hidden transition-[height] duration-[650ms] ease-[cubic-bezier(0.34,1.25,0.64,1)] motion-reduce:transition-none ${box}`}
        style={{
          height: isOpen ? barHeight + contentHeight : barHeight || undefined,
        }}
      >
        <button
          ref={barRef}
          type="button"
          onClick={() => (isOpen ? setIsOpen(false) : open())}
          aria-expanded={isOpen}
          className="flex w-full items-center gap-3 px-4 py-3 transition-colors hover:bg-base-content/6"
        >
          {pill}
          <span className="ml-auto flex items-center">
            {isOwner ? (
              <ChevronDown
                size={16}
                strokeWidth={1.5}
                aria-hidden
                className={`transition-transform duration-500 ${isOpen ? "rotate-180" : ""}`}
              />
            ) : (
              <Lock size={16} strokeWidth={1.5} aria-label="Set by owner" />
            )}
          </span>
        </button>

        <div
          ref={contentRef}
          inert={!isOpen}
          className="flex flex-col gap-4 border-t border-base-300 px-4 pt-4 pb-4"
        >
          {!isOwner && (
            <p className="flex items-center gap-1.5 text-xs leading-4 font-medium text-base-content/70">
              <Lock size={14} strokeWidth={1.5} aria-hidden />
              Set by owner
            </p>
          )}
          {sections.map((section, index) => (
            <div
              key={index}
              className={`transition-[opacity,transform,filter] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                isOpen
                  ? "translate-y-0 opacity-100 blur-0"
                  : "translate-y-4 opacity-0 blur-[2px]"
              }`}
              style={{
                transitionDelay: isOpen ? `${120 + index * 60}ms` : "0ms",
              }}
            >
              {section}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PaintRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <p className={LABEL}>{label}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

// Figma: Paint swatch. La elegida lleva un anillo primary separado
function Swatch({
  name,
  hex,
  selected,
  saving,
  disabled,
  onClick,
}: {
  name: string;
  hex: string;
  selected: boolean;
  saving: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      title={name}
      aria-label={name}
      aria-pressed={selected}
      disabled={disabled}
      onClick={onClick}
      className={`flex size-8 items-center justify-center rounded-full border border-white/16 outline-offset-2 transition ${
        selected
          ? "outline-2 outline-primary"
          : "hover:outline-2 hover:outline-base-content/30"
      }`}
      style={{ background: hex }}
    >
      {saving && <span className="loading loading-spinner loading-xs" />}
    </button>
  );
}
