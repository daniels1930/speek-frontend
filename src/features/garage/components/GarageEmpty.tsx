import Link from "next/link";
import { Plus, Warehouse } from "lucide-react";

// Garaje vacío (Figma: 07 · My Garage / Empty)
export default function GarageEmpty() {
  return (
    <section className="glow flex flex-col items-center justify-center gap-3 rounded-box border border-base-300 bg-base-200 px-6 py-24 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-base-content/24">
        <Warehouse className="size-5" strokeWidth={1.75} aria-hidden="true" />
      </span>
      <h2 className="text-xl leading-7 font-semibold">Your garage is empty</h2>
      <p className="max-w-72 text-sm leading-5 text-base-content/70">
        Add your first car or motorcycle to start documenting your build.
      </p>
      <Link
        href="/garage/new"
        className="btn mt-2 h-9 gap-2 rounded-field border-0 bg-base-content px-3 text-sm font-semibold text-base-100 shadow-none hover:bg-base-content/85 active:scale-[0.98]"
      >
        <Plus className="size-4" strokeWidth={1.5} aria-hidden="true" />
        Add vehicle
      </Link>
    </section>
  );
}
