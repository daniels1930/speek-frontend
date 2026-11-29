import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  formatMoney,
  formatMonth,
  type VehicleProfile,
} from "@/features/garage";

// Figma: Build summary (columna derecha de Questions)
export default function BuildSummaryCard({
  vehicle,
}: {
  vehicle: VehicleProfile;
}) {
  const installed = vehicle.modifications.filter(
    (mod) => mod.status === "installed",
  );
  const planned = vehicle.modifications.length - installed.length;
  const total = vehicle.modifications.length;
  const invested = installed.reduce(
    (sum, mod) => sum + (Number(mod.price) || 0),
    0,
  );
  // Última mejora registrada o instalada
  const last = vehicle.modifications
    .map((mod) => mod.install_date ?? mod.created_at)
    .sort()
    .at(-1);
  const details = [
    invested > 0 && `${formatMoney(invested)} invested`,
    last && `Last update ${formatMonth(last)}`,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <aside className="glow flex flex-col gap-4 rounded-box border border-white/16 bg-base-200 p-6">
      <p className="text-xs leading-4 font-semibold tracking-[0.96px] text-base-content/70 uppercase">
        Build summary
      </p>
      <p className="font-display text-2xl leading-[30px] font-semibold">
        {installed.length} installed · {planned} planned
      </p>
      {total > 0 && (
        <div
          className="flex h-1.5 gap-1 overflow-hidden rounded-full"
          role="img"
          aria-label={`${installed.length} of ${total} modifications installed`}
        >
          {installed.length > 0 && (
            <span
              className="bg-installed"
              style={{ flexGrow: installed.length }}
            />
          )}
          {planned > 0 && (
            <span className="bg-planned" style={{ flexGrow: planned }} />
          )}
        </div>
      )}
      <div className="flex items-center gap-2">
        <span className="flex h-6 items-center rounded-selector bg-installed px-2 text-xs leading-4 font-semibold tracking-[0.96px] text-installed-content uppercase">
          Installed
        </span>
        <span className="flex h-6 items-center gap-1 rounded-selector border border-planned px-2 text-xs leading-4 font-semibold tracking-[0.96px] uppercase">
          <span aria-hidden className="size-1.5 rounded-full bg-planned" />
          Planned
        </span>
      </div>
      <p className="text-sm leading-5 text-base-content/70">
        {details || "No modifications yet"}
      </p>
      <Link
        href={`/vehicles/${vehicle.id}/build`}
        className="flex h-13 items-center gap-2 self-start rounded-field border border-base-300 bg-base-content/6 px-5 text-[15px] leading-5 font-semibold tracking-[0.15px] transition-colors hover:bg-base-content/16"
      >
        View build
        <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
      </Link>
    </aside>
  );
}
