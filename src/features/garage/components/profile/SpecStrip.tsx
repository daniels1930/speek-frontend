import { Fragment, type ReactNode } from "react";
import { Car, Gauge, LayoutDashboard, Settings, Wrench } from "lucide-react";
import type { GarageVehicle } from "../../types";
import { parsePaint } from "../../paint";
import { colorToCss, formatKm } from "../../utils";
import { BLEED, CONTAINER, LABEL } from "./layout";

interface Spec {
  label: string;
  value: ReactNode;
  icon: ReactNode;
}

const icon = (Icon: typeof Car) => (
  <Icon
    size={24}
    strokeWidth={2}
    className="shrink-0 text-primary"
    aria-hidden
  />
);

// Figma: Spec strip. Ícono + valor + etiqueta separados por líneas, sobre una banda base-200.
// Solo se muestran los datos que tiene el vehículo
export default function SpecStrip({ vehicle }: { vehicle: GarageVehicle }) {
  const paint = colorToCss(vehicle.color);
  const specs = (
    [
      vehicle.potence && {
        label: "Power",
        value: vehicle.potence,
        icon: icon(LayoutDashboard),
      },
      vehicle.transmission && {
        label: "Gearbox",
        value: vehicle.transmission,
        icon: icon(Settings),
      },
      vehicle.traction && {
        label: "Drivetrain",
        value: vehicle.traction,
        icon: icon(Car),
      },
      vehicle.motor && {
        label: "Engine",
        value: vehicle.motor,
        icon: icon(Wrench),
      },
      vehicle.kilometraje !== null && {
        label: "Mileage",
        value: formatKm(vehicle.kilometraje),
        icon: icon(Gauge),
      },
      vehicle.color && {
        label: "Color",
        // Figma: "Midnight Black · Gloss" con el acabado más tenue
        value: (
          <>
            {parsePaint(vehicle.color)?.name}{" "}
            <span className="text-base-content/70">
              · {parsePaint(vehicle.color)?.finish}
            </span>
          </>
        ),
        icon: (
          <span
            aria-hidden
            className="size-4 shrink-0 rounded-full border-[1.5px] border-base-content/40"
            style={{ background: paint ?? "transparent" }}
          />
        ),
      },
    ] as (Spec | false | null | "")[]
  ).filter((spec): spec is Spec => !!spec);

  if (specs.length === 0) return null;

  return (
    <section
      aria-label="Specs"
      className={`${BLEED} border-y border-base-300 bg-base-200`}
    >
      <ul
        className={`${CONTAINER} flex items-center gap-6 overflow-x-auto py-8 lg:justify-between`}
      >
        {specs.map((spec, index) => (
          <Fragment key={spec.label}>
            {index > 0 && (
              <li aria-hidden className="h-10 w-px shrink-0 bg-base-300" />
            )}
            <li className="flex shrink-0 items-center gap-3">
              {spec.icon}
              <div className="flex flex-col whitespace-nowrap">
                <p className="text-xl leading-7 font-semibold">{spec.value}</p>
                <p className={`${LABEL} text-base-content/70`}>{spec.label}</p>
              </div>
            </li>
          </Fragment>
        ))}
      </ul>
    </section>
  );
}
