import Link from "next/link";

type VehicleTab = "overview" | "build" | "posts" | "questions";

interface VehicleTabsProps {
  vehicleId: string;
  active: VehicleTab;
  /** Cuántas mejoras tiene el build (badge de la pestaña Build) */
  buildCount?: number;
}

// Figma: Tab bar (subrayado). Cada pestaña es su propia ruta del vehículo
export default function VehicleTabs({
  vehicleId,
  active,
  buildCount,
}: VehicleTabsProps) {
  const tabs: {
    id: VehicleTab;
    label: string;
    href: string;
    count?: number;
  }[] = [
    { id: "overview", label: "Overview", href: `/vehicles/${vehicleId}` },
    {
      id: "build",
      label: "Build",
      href: `/vehicles/${vehicleId}/build`,
      count: buildCount,
    },
    // Posts es una pestaña dentro del mismo perfil
    { id: "posts", label: "Posts", href: `/vehicles/${vehicleId}?tab=posts` },
    {
      id: "questions",
      label: "Questions",
      href: `/vehicles/${vehicleId}/questions`,
    },
  ];

  return (
    <nav
      aria-label="Vehicle sections"
      className="relative flex gap-2 overflow-x-auto"
    >
      <span
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-px bg-base-300"
      />
      {tabs.map((tab) => {
        const isActive = tab.id === active;
        return (
          <Link
            key={tab.id}
            href={tab.href}
            aria-current={isActive ? "page" : undefined}
            className={`relative flex h-12 shrink-0 items-center gap-2 px-4 text-sm leading-5 font-medium transition-colors ${
              isActive
                ? "border-b-2 border-primary"
                : "text-base-content/60 hover:text-base-content"
            }`}
          >
            {tab.label}
            {!!tab.count && (
              <span className="rounded-field bg-base-content/24 px-1.5 py-0.5 text-xs leading-4 font-medium tracking-[0.12px] text-base-content">
                {tab.count}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
