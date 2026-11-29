import { EllipsisVertical } from "lucide-react";
import type { VehicleFormValues } from "../vehicle-form";
import ColorDot from "./ColorDot";
import VehiclePhoto from "./VehiclePhoto";
import { VehicleTypeBadge } from "./VehicleTypeBadge";

// Figma: Preview in My Garage. La misma tarjeta del garage, armada con lo que se va escribiendo
export default function VehiclePreviewCard({ values }: { values: VehicleFormValues }) {
  const name = values.name.trim() || "Vehicle name";
  const line =
    [values.brand.trim() || "Brand", values.model.trim() || "Model", values.year.trim() || "Year"].join(" · ");
  const specs = [values.potence.trim(), values.transmission].filter(Boolean).join(" · ") || "Specs show up here";

  return (
    <section className="flex flex-col gap-3" aria-label="Preview in My Garage">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xs leading-4 font-semibold tracking-[0.96px] text-base-content/70 uppercase">
          Preview in My Garage
        </h2>
        <p className="text-xs leading-4 font-medium tracking-[0.12px] text-base-content/70">Updates as you type</p>
      </div>

      <article
        aria-hidden
        className="glow flex flex-col rounded-box border border-white/16 bg-base-200 shadow-[0_1px_2px_rgb(0_0_0/0.6),0_4px_12px_-2px_rgb(0_0_0/0.6)]"
      >
        <VehiclePhoto src={values.photo || null} alt="" className="aspect-[612/203] w-full rounded-t-box" />

        <div className="flex flex-col gap-3 p-5">
          <div className="flex items-center gap-2">
            <div className="flex flex-1 items-center gap-2">
              <VehicleTypeBadge type={values.type} />
            </div>
            {/* Solo de muestra: en la vista previa el menú no hace nada */}
            <span className="flex size-9 items-center justify-center rounded-field">
              <EllipsisVertical size={20} strokeWidth={1.75} />
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <p className="font-display text-2xl leading-[30px] font-semibold break-words">{name}</p>
            <div className="flex items-center gap-2">
              <p className="text-sm leading-5 text-base-content/70">{line}</p>
              <ColorDot color={values.color || null} />
            </div>
            <p className="font-display text-[13px] leading-5 font-medium tracking-[0.52px] uppercase">{specs}</p>
          </div>
        </div>
      </article>
    </section>
  );
}
