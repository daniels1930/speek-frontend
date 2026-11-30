import { ChevronDown, LayoutGrid, List, Search } from "lucide-react";
import type { DreamFilter, DreamSort, DreamView } from "../types";

const FILTERS: { id: DreamFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "carro", label: "Cars" },
  { id: "moto", label: "Motorcycles" },
];

const SORTS: { id: DreamSort; label: string }[] = [
  { id: "recent", label: "Recently saved" },
  { id: "oldest", label: "Oldest saved" },
  { id: "mods", label: "Most mods" },
  { id: "name", label: "Name A–Z" },
];

interface DreamFiltersProps {
  filter: DreamFilter;
  onFilter: (filter: DreamFilter) => void;
  search: string;
  onSearch: (search: string) => void;
  sort: DreamSort;
  onSort: (sort: DreamSort) => void;
  view: DreamView;
  onView: (view: DreamView) => void;
}

// Figma: Filters. Tipo de vehículo, búsqueda por marca o modelo, orden y vista grid / lista
export default function DreamFilters(props: DreamFiltersProps) {
  const { filter, onFilter, search, onSearch, sort, onSort, view, onView } =
    props;

  return (
    <div className="flex flex-col gap-4 xl:flex-row xl:items-center">
      <div
        role="group"
        aria-label="Vehicle type"
        className="flex flex-wrap gap-3"
      >
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={filter === item.id}
            onClick={() => onFilter(item.id)}
            className={`h-9 rounded-full border px-3 text-sm leading-5 font-semibold tracking-[0.14px] transition-colors ${
              filter === item.id
                ? "border-primary bg-primary text-primary-content"
                : "border-base-300 bg-base-content/6 hover:bg-base-content/16"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="flex-1 max-xl:hidden" />

      <div className="flex flex-wrap gap-3">
        <label className="flex h-13 min-w-0 basis-full items-center gap-3 rounded-field border border-base-300 bg-base-200 px-4 focus-within:border-primary sm:w-80 sm:basis-auto">
          <Search
            size={20}
            strokeWidth={1.75}
            aria-hidden
            className="shrink-0 text-base-content/70"
          />
          <span className="sr-only">Search by brand or model</span>
          <input
            type="search"
            value={search}
            onChange={(event) => onSearch(event.target.value)}
            placeholder="Search by brand or model"
            className="min-w-0 grow bg-transparent outline-none placeholder:text-base-content/50"
          />
        </label>

        <label className="relative flex h-13 flex-1 items-center rounded-field border border-base-300 bg-base-200 focus-within:border-primary sm:w-65 sm:flex-none">
          <span className="sr-only">Sort by</span>
          <select
            value={sort}
            onChange={(event) => onSort(event.target.value as DreamSort)}
            className="h-full w-full cursor-pointer appearance-none bg-transparent pr-10 pl-4 text-base outline-none"
          >
            {SORTS.map((item) => (
              <option key={item.id} value={item.id} className="bg-base-200">
                Sort by: {item.label}
              </option>
            ))}
          </select>
          <ChevronDown
            size={20}
            strokeWidth={1.75}
            aria-hidden
            className="pointer-events-none absolute right-4"
          />
        </label>

        <div
          role="group"
          aria-label="View"
          className="flex h-13 items-center gap-1 rounded-field border border-base-300 p-1 max-sm:hidden"
        >
          {(
            [
              { id: "grid", label: "Grid view", Icon: LayoutGrid },
              { id: "list", label: "List view", Icon: List },
            ] as const
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={view === id}
              aria-label={label}
              onClick={() => onView(id)}
              className={`flex size-10 items-center justify-center rounded-selector border transition-colors ${
                view === id
                  ? "border-primary text-primary"
                  : "border-transparent hover:bg-base-content/10"
              }`}
            >
              <Icon size={20} strokeWidth={1.75} aria-hidden />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
