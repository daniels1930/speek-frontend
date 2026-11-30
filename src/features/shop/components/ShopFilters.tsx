"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { ArrowDownAZ, ArrowUpAZ, Search, SlidersHorizontal, X } from "lucide-react";
import type {
  ProductCategory,
  ProductSortField,
  ProductVehicleType,
  SortOrder,
} from "../types";

interface ShopFiltersProps {
  categories: ProductCategory[];
}

const SORT_OPTIONS: { value: ProductSortField; label: string }[] = [
  { value: "created_at", label: "Newest" },
  { value: "price", label: "Price" },
  { value: "name", label: "Name" },
];

const VEHICLE_OPTIONS: { value: "" | ProductVehicleType; label: string }[] = [
  { value: "", label: "All vehicles" },
  { value: "carro", label: "Car" },
  { value: "moto", label: "Motorcycle" },
];

// Barra de búsqueda, orden (created_at DESC por defecto) y chips de categoría sincronizados con los searchParams de la URL
export default function ShopFilters({ categories }: ShopFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const currentSearch = searchParams.get("search") ?? "";
  const currentCategoryId = searchParams.get("category_id") ?? "";
  const currentVehicleType = (searchParams.get("vehicle_type") ?? "") as "" | ProductVehicleType;
  const currentSortBy = (searchParams.get("sort_by") ?? "created_at") as ProductSortField;
  const currentOrder = (searchParams.get("order") ?? "DESC") as SortOrder;

  const [searchValue, setSearchValue] = useState(currentSearch);
  const [prevUrlSearch, setPrevUrlSearch] = useState(currentSearch);
  const [showSortMenu, setShowSortMenu] = useState(false);

  if (currentSearch !== prevUrlSearch) {
    setPrevUrlSearch(currentSearch);
    setSearchValue(currentSearch);
  }

  function updateParams(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());

    for (const [key, value] of Object.entries(updates)) {
      if (!value || value.trim() === "") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    }

    // Al cambiar filtros u orden se reinicia la página a la 1
    if (!("page" in updates)) {
      params.delete("page");
    }

    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    });
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    updateParams({ search: searchValue.trim() || null });
  }

  function handleClearSearch() {
    setSearchValue("");
    updateParams({ search: null });
  }

  function toggleOrder() {
    const nextOrder: SortOrder = currentOrder === "DESC" ? "ASC" : "DESC";
    updateParams({ order: nextOrder });
  }

  const OrderIcon = currentOrder === "DESC" ? ArrowDownAZ : ArrowUpAZ;

  return (
    <section aria-label="Shop filters" className="flex flex-col gap-4">
      {/* Fila superior: barra de búsqueda ancha + controles de orden a la izquierda y título SHOP a la derecha */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex w-full max-w-2xl items-center gap-2.5">
          <form onSubmit={handleSearchSubmit} className="flex flex-1 items-center">
            <div className="input flex h-11 w-full items-center gap-2.5 rounded-field border border-base-300 bg-base-200 px-3.5 text-sm shadow-none focus-within:border-primary focus-within:outline-none">
              <Search className="size-4 shrink-0 text-base-content/60" aria-hidden="true" />
              <input
                type="search"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Search products..."
                aria-label="Search products"
                className="grow bg-transparent text-sm text-base-content placeholder:text-base-content/50 focus:outline-none"
              />
              {searchValue && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Clear search"
                  className="text-base-content/60 hover:text-base-content"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </form>

          {/* Botón de criterio de orden y filtro de tipo de vehículo */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowSortMenu((prev) => !prev)}
              aria-expanded={showSortMenu}
              aria-label="Filter and sort options"
              className={`btn btn-square h-11 w-11 rounded-field border border-base-300 bg-base-200 text-base-content shadow-none hover:bg-base-300 ${
                showSortMenu || currentVehicleType || currentSortBy !== "created_at"
                  ? "border-primary/60 text-primary"
                  : ""
              }`}
            >
              <SlidersHorizontal className="size-4" aria-hidden="true" />
            </button>

            {showSortMenu && (
              <div className="absolute right-0 z-30 mt-2 w-56 rounded-box border border-base-300 bg-base-200 p-3 shadow-xl">
                <p className="mb-1.5 text-xs font-semibold tracking-wider text-base-content/60 uppercase">
                  Sort by
                </p>
                <div className="flex flex-col gap-1">
                  {SORT_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => {
                        updateParams({ sort_by: option.value });
                        setShowSortMenu(false);
                      }}
                      className={`flex items-center justify-between rounded-field px-2.5 py-1.5 text-left text-xs font-semibold transition-colors ${
                        currentSortBy === option.value
                          ? "bg-primary text-primary-content"
                          : "text-base-content/80 hover:bg-base-300"
                      }`}
                    >
                      <span>{option.label}</span>
                    </button>
                  ))}
                </div>

                <p className="mt-3 mb-1.5 text-xs font-semibold tracking-wider text-base-content/60 uppercase">
                  Vehicle type
                </p>
                <div className="flex flex-col gap-1">
                  {VEHICLE_OPTIONS.map((option) => (
                    <button
                      key={option.label}
                      type="button"
                      onClick={() => {
                        updateParams({ vehicle_type: option.value || null });
                        setShowSortMenu(false);
                      }}
                      className={`flex items-center justify-between rounded-field px-2.5 py-1.5 text-left text-xs font-semibold transition-colors ${
                        currentVehicleType === option.value
                          ? "bg-primary text-primary-content"
                          : "text-base-content/80 hover:bg-base-300"
                      }`}
                    >
                      <span>{option.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Botón para alternar dirección DESC / ASC */}
          <button
            type="button"
            onClick={toggleOrder}
            aria-label={`Sort order: ${currentOrder === "DESC" ? "Descending" : "Ascending"}`}
            title={`Order: ${currentOrder}`}
            className="btn btn-square h-11 w-11 rounded-field border border-base-300 bg-base-200 text-base-content shadow-none hover:bg-base-300"
          >
            <OrderIcon className="size-4" aria-hidden="true" />
          </button>
        </div>

        <h1 className="font-display text-3xl font-bold tracking-wider text-base-content uppercase lg:text-right lg:text-4xl">
          SHOP
        </h1>
      </div>

      {/* Fila inferior: chips de categoría (chip activo en rojo primary) */}
      <div
        role="tablist"
        aria-label="Product categories"
        className={`flex flex-wrap items-center gap-2 ${isPending ? "opacity-75" : ""}`}
      >
        <button
          type="button"
          role="tab"
          aria-selected={currentCategoryId === ""}
          onClick={() => updateParams({ category_id: null })}
          className={`h-7 cursor-pointer rounded-field px-3 text-xs font-semibold transition-colors ${
            currentCategoryId === ""
              ? "bg-primary text-primary-content"
              : "border border-base-300 bg-base-200 text-base-content/75 hover:bg-base-300 hover:text-base-content"
          }`}
        >
          All
        </button>

        {categories.map((category) => {
          const isActive = currentCategoryId === String(category.id);
          return (
            <button
              key={category.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() =>
                updateParams({
                  category_id: isActive ? null : String(category.id),
                })
              }
              className={`h-7 cursor-pointer rounded-field px-3 text-xs font-semibold transition-colors ${
                isActive
                  ? "bg-primary text-primary-content"
                  : "border border-base-300 bg-base-200 text-base-content/75 hover:bg-base-300 hover:text-base-content"
              }`}
            >
              {category.name}
            </button>
          );
        })}
      </div>
    </section>
  );
}
