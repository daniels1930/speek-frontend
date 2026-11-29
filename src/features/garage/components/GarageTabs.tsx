import Link from "next/link";

interface GarageTabsProps {
  active: "garage" | "dream";
  garageCount: number | null;
  dreamCount: number | null;
}

// Pestañas My Garage / Dream Garage con su contador (Figma: Tab bar)
export default function GarageTabs({ active, garageCount, dreamCount }: GarageTabsProps) {
  const tabs = [
    { key: "garage", label: "My Garage", href: "/garage", count: garageCount },
    { key: "dream", label: "Dream Garage", href: "/dream-garage", count: dreamCount },
  ] as const;

  return (
    <nav aria-label="Garage sections" className="relative flex items-center gap-2">
      <span className="absolute right-0 bottom-0 left-0 h-px bg-base-300" />
      {tabs.map((tab) => {
        const isActive = tab.key === active;
        return (
          <Link
            key={tab.key}
            href={tab.href}
            aria-current={isActive ? "page" : undefined}
            className={`relative flex h-12 items-center gap-2 border-b-2 px-4 text-sm leading-5 font-medium ${
              isActive ? "border-primary text-base-content" : "border-transparent text-base-content/60 hover:text-base-content"
            }`}
          >
            {tab.label}
            {tab.count !== null && (
              <span className="rounded-md bg-base-content/24 px-1.5 py-0.5 text-xs leading-4 font-medium tracking-[0.12px] text-base-content">
                {tab.count}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
