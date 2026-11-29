"use client";

import {
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import {
  VehicleModel3D,
  colorToCss,
  parsePaint,
  type VehicleProfile,
} from "@/features/garage";
import type { BuildMod, CatalogPart } from "../types";
import { modCategory } from "../utils";
import CustomizePanel from "./CustomizePanel";
import SelectedPart from "./SelectedPart";

interface BuildShowroomProps {
  vehicle: VehicleProfile;
  mods: BuildMod[];
  /** Piezas del catálogo: cada una tiene su punto fijo en el modelo */
  catalog: CatalogPart[];
  isOwner: boolean;
  /** Guarda la pintura nueva (solo el dueño) */
  onPaintChange: (color: string) => Promise<void>;
  /** Agregar mejora; con pieza = viene del panel de una pieza sin mejoras */
  onAddMod: (partId?: string) => void;
  /** "View details" del panel de la pieza: lleva a la lista filtrada */
  onViewPart: (category: string) => void;
}

const STEP = Math.PI / 4;

// Botón Accent del Figma (corte diagonal en las esquinas)
const ACCENT =
  "flex h-13 items-center gap-2 bg-primary px-5 text-[15px] leading-5 font-semibold tracking-[0.15px] text-primary-content transition-[filter] [clip-path:polygon(0_0,calc(100%-12px)_0,100%_45%,100%_100%,12px_100%,0_55%)] hover:brightness-110 active:scale-[0.98]";

// Figma: Build showroom. El vehículo en 3D con su nombre gigante de fondo y un punto en cada pieza con mejoras.
// Se gira arrastrando o con las flechas; al tocar un punto la cámara se acerca y se ven sus mejoras
export default function BuildShowroom({
  vehicle,
  mods,
  catalog,
  isOwner,
  onPaintChange,
  onAddMod,
  onViewPart,
}: BuildShowroomProps) {
  const areaRef = useRef<HTMLDivElement>(null);
  // Giro manual que lee el visor 3D en cada cuadro
  const spin = useRef(0);
  const drag = useRef<{ x: number; start: number } | null>(null);
  // Mientras se arrastra, el giro automático se pausa
  const dragging = useRef(false);
  const [selected, setSelected] = useState<string | null>(null);

  // Puntos fijos: uno por pieza del catálogo (menos "Other"), tenga o no mejoras.
  // Así se sabe dónde va cada mejora sin tener que adivinar
  const hotspots = useMemo(() => {
    const withMods = new Set(mods.map(modCategory));
    const parts = [
      ...new Set(catalog.map((part) => part.category ?? part.name)),
    ].filter((category) => category.toLowerCase() !== "other");
    return parts.map((category) => ({
      id: category,
      label: category,
      hasMods: withMods.has(category),
    }));
  }, [mods, catalog]);
  const selectedPart = catalog.find(
    (part) => (part.category ?? part.name) === selected,
  );
  const selectedMods = selected
    ? mods.filter((mod) => modCategory(mod) === selected)
    : [];

  function onPointerDown(event: ReactPointerEvent) {
    drag.current = { x: event.clientX, start: spin.current };
    dragging.current = true;
    (event.currentTarget as Element).setPointerCapture?.(event.pointerId);
  }
  function onPointerMove(event: ReactPointerEvent) {
    if (!drag.current) return;
    spin.current = drag.current.start + (event.clientX - drag.current.x) * 0.01;
  }
  function onPointerUp() {
    drag.current = null;
    dragging.current = false;
  }

  const partPanel = selected && (
    <SelectedPart
      category={selected}
      mods={selectedMods}
      onClose={() => setSelected(null)}
      onViewDetails={() => onViewPart(selected)}
      onAdd={
        isOwner && selectedPart ? () => onAddMod(selectedPart.id) : undefined
      }
    />
  );

  return (
    <div className="flex flex-col gap-3">
      <div
        ref={areaRef}
        className="relative aspect-[1568/820] min-h-110 w-full overflow-clip rounded-box border border-white/16 bg-base-100 bg-[radial-gradient(55%_30%_at_50%_78%,color-mix(in_oklab,var(--color-primary)_22%,transparent),transparent)]"
      >
        {/* Nombre gigante de fondo y líneas diagonales */}
        <p
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-1/2 font-display text-[18vw] leading-none font-bold tracking-[-0.02em] whitespace-nowrap uppercase italic opacity-5 lg:text-[290px]"
        >
          {vehicle.model}
        </p>
        <span
          aria-hidden
          className="absolute -top-44 left-[38%] h-[1200px] w-1.5 rotate-28 bg-primary opacity-25"
        />
        <span
          aria-hidden
          className="absolute -top-44 left-[34%] h-[1200px] w-1.5 rotate-28 bg-primary opacity-55"
        />

        {/* El vehículo: solo se mueve al arrastrarlo (o con las flechas) */}
        <div
          className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <VehicleModel3D
            type={vehicle.type}
            paint={colorToCss(vehicle.color)}
            finish={parsePaint(vehicle.color)?.finish}
            trackRef={areaRef}
            spinRef={spin}
            draggingRef={dragging}
            mode="showroom"
            hotspots={hotspots}
            selected={selected}
            onSelect={setSelected}
          />
        </div>

        {/* Arriba: Customize a la izquierda, Add modification en el centro, la pieza elegida a la derecha */}
        <div className="absolute top-4 left-4 z-30 lg:top-8 lg:left-8">
          <CustomizePanel
            vehicle={vehicle}
            isOwner={isOwner}
            onChange={onPaintChange}
          />
        </div>
        {isOwner && (
          <button
            type="button"
            onClick={() => onAddMod()}
            className={`absolute bottom-16 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap max-sm:h-11 max-sm:px-4 max-sm:text-sm lg:top-8 lg:bottom-auto ${ACCENT}`}
          >
            <Plus size={16} strokeWidth={1.5} aria-hidden />
            Add modification
          </button>
        )}
        {/* Pantallas grandes: la pieza elegida arriba a la derecha, como en el Figma */}
        {selected && (
          <div className="absolute top-8 right-8 z-30 hidden w-90 lg:block">
            {partPanel}
          </div>
        )}

        {/* Flechas para girar de a 45° */}
        <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-4 lg:bottom-8">
          <RotateButton
            label="Rotate left"
            onClick={() => (spin.current -= STEP)}
          >
            <ChevronLeft size={20} strokeWidth={1.75} aria-hidden />
          </RotateButton>
          <p className="hidden text-xs leading-4 font-medium tracking-[0.12px] whitespace-nowrap text-base-content/70 sm:block">
            Drag to rotate
            {hotspots.length > 0 && " · Tap a part to see its mods"}
          </p>
          <RotateButton
            label="Rotate right"
            onClick={() => (spin.current += STEP)}
          >
            <ChevronRight size={20} strokeWidth={1.75} aria-hidden />
          </RotateButton>
        </div>
      </div>
      {/* Celular y tablet: la pieza elegida va debajo del visor para no tapar la pieza */}
      {selected && <div className="lg:hidden">{partPanel}</div>}
    </div>
  );
}

function RotateButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex size-9 items-center justify-center rounded-selector border border-base-300 bg-base-content/6 transition-colors hover:bg-base-content/16"
    >
      {children}
    </button>
  );
}
