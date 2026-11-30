"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Car, Compass, Heart } from "lucide-react";
import {
  ConfirmModal,
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components";
import { GarageTabs, garageService } from "@/features/garage";
import { useDreamGarage } from "../hooks/useDreamGarage";
import type { DreamEntry, DreamFilter, DreamSort, DreamView } from "../types";
import DreamCarCard from "./DreamCarCard";
import DreamCarRow from "./DreamCarRow";
import DreamFilters from "./DreamFilters";
import FeaturedDreamCar from "./FeaturedDreamCar";

const TITLE =
  "font-display text-[32px] leading-10 font-bold tracking-[-0.48px] uppercase italic lg:text-5xl lg:leading-[52px]";

// Filtro, búsqueda y orden de la lista (todo en el navegador: la lista ya está completa)
function applyFilters(
  entries: DreamEntry[],
  filter: DreamFilter,
  search: string,
  sort: DreamSort,
) {
  const query = search.trim().toLowerCase();
  const result = entries.filter(({ car }) => {
    if (filter !== "all" && car.type !== filter) return false;
    if (!query) return true;
    return [car.brand, car.model, car.name].some((text) =>
      text?.toLowerCase().includes(query),
    );
  });
  const time = (entry: DreamEntry) => new Date(entry.created_at).getTime();
  return result.sort((a, b) => {
    if (sort === "oldest") return time(a) - time(b);
    if (sort === "mods") return b.car.mods_count - a.car.mods_count;
    if (sort === "name")
      return (a.car.name ?? a.car.model).localeCompare(
        b.car.name ?? b.car.model,
      );
    return time(b) - time(a);
  });
}

interface DreamGarageViewProps {
  /** Vista pública de otro usuario; sin él es mi Dream Garage */
  userId?: string;
}

// Figma: 13 · Dream Garage (Grid / List / Empty / Public view)
export default function DreamGarageView({ userId }: DreamGarageViewProps) {
  const dream = useDreamGarage(userId);
  const { user, isMine, entries } = dream;

  const [filter, setFilter] = useState<DreamFilter>("all");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<DreamSort>("recent");
  const [view, setView] = useState<DreamView>("grid");
  // Mi Dream Garage: el que se va a quitar (abre la confirmación)
  const [toRemove, setToRemove] = useState<DreamEntry | null>(null);

  // Contador de la pestaña My Garage (solo en mi vista)
  const [garageCount, setGarageCount] = useState<number | null>(null);
  useEffect(() => {
    if (!isMine || !user) return;
    garageService
      .getUserVehicles(user.id)
      .then((vehicles) => setGarageCount(vehicles.length))
      .catch(() => {});
  }, [isMine, user]);

  // Mi propio enlace público lleva a mi Dream Garage (con sus pestañas)
  const router = useRouter();
  useEffect(() => {
    if (userId && userId === user?.id) router.replace("/dream-garage");
  }, [router, user, userId]);

  // El último guardado va destacado arriba; el resto, en la lista con filtros
  const [featured, ...rest] = entries;
  const visible = applyFilters(rest, filter, search, sort);

  if (dream.isLoading) return <LoadingState label="Loading Dream Garage…" />;

  if (dream.notFound) {
    return (
      <EmptyState
        title="User not found"
        description="The account may have been deleted or the link is wrong."
        action={
          <Link href="/feed" className="link">
            Back to the community
          </Link>
        }
      />
    );
  }

  const count = entries.length;
  const ownerName = dream.owner?.name.split(" ")[0] ?? "they";
  const pageTitle = isMine
    ? "Dream Garage | Speek"
    : `@${dream.owner?.username ?? "user"}'s Dream Garage | Speek`;

  // Corazón de una tarjeta: en mi vista pide confirmar y quita; en la pública guarda o quita de la mía
  const heartFor = (entry: DreamEntry) => ({
    saved: isMine
      ? true
      : entry.car.user_id === user?.id
        ? null
        : dream.isInMine(entry.car.id),
    onToggleSave: () =>
      isMine ? setToRemove(entry) : dream.toggleMine(entry.car),
  });

  return (
    <div className="flex flex-col gap-12">
      <title>{pageTitle}</title>
      {isMine && (
        <GarageTabs
          active="dream"
          garageCount={garageCount}
          dreamCount={count}
        />
      )}

      <header className="flex flex-col gap-1">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h1 className={TITLE}>
            {isMine
              ? "Dream Garage"
              : `@${dream.owner?.username}'s Dream Garage`}
          </h1>
          {!dream.error && (
            <p className="text-lg leading-6 text-base-content/70">
              {count} dream {count === 1 ? "car" : "cars"}
            </p>
          )}
        </div>
        <p className="text-sm leading-5">
          {isMine
            ? "The builds that keep you up at night"
            : `The builds that keep ${ownerName} up at night`}
        </p>
      </header>

      {dream.error ? (
        <ErrorState message={dream.error} onRetry={dream.retry} />
      ) : !featured ? (
        <DreamGarageEmpty isMine={isMine} username={dream.owner?.username} />
      ) : (
        <>
          <FeaturedDreamCar entry={featured} {...heartFor(featured)} />

          {rest.length > 0 && (
            <section
              aria-label="Saved vehicles"
              className="flex flex-col gap-12"
            >
              <DreamFilters
                filter={filter}
                onFilter={setFilter}
                search={search}
                onSearch={setSearch}
                sort={sort}
                onSort={setSort}
                view={view}
                onView={setView}
              />

              {visible.length === 0 ? (
                <EmptyState
                  title="No matches"
                  description="Try another brand, model or vehicle type."
                  action={
                    <button
                      type="button"
                      className="link"
                      onClick={() => {
                        setFilter("all");
                        setSearch("");
                      }}
                    >
                      Clear filters
                    </button>
                  }
                />
              ) : view === "grid" ? (
                <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                  {visible.map((entry) => (
                    <DreamCarCard
                      key={entry.id}
                      entry={entry}
                      {...heartFor(entry)}
                    />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  {visible.map((entry) => (
                    <DreamCarRow
                      key={entry.id}
                      entry={entry}
                      {...heartFor(entry)}
                    />
                  ))}
                </div>
              )}
            </section>
          )}
        </>
      )}

      <ConfirmModal
        isOpen={toRemove !== null}
        icon={<Heart className="size-6" strokeWidth={2} aria-hidden="true" />}
        title="Remove from Dream Garage?"
        message="You can save it again anytime."
        confirmLabel="Remove"
        onConfirm={() => {
          if (toRemove) dream.remove(toRemove);
          setToRemove(null);
        }}
        onCancel={() => setToRemove(null)}
      />
    </div>
  );
}

// Figma: 13 · Dream Garage / Empty
function DreamGarageEmpty({
  isMine,
  username,
}: {
  isMine: boolean;
  username?: string;
}) {
  return (
    <section className="flex flex-col items-center justify-center gap-3 px-6 py-24 text-center">
      <Car
        className="mb-6 size-30 text-base-content/40"
        strokeWidth={1.25}
        aria-hidden="true"
      />
      <h2 className="font-display text-2xl leading-[30px] font-semibold">
        {isMine
          ? "Your Dream Garage is empty"
          : `@${username} hasn't saved any builds yet`}
      </h2>
      <p className="text-sm leading-5 text-base-content/70">
        {isMine
          ? "Save the builds you love from the community"
          : "Check back later for new dream cars"}
      </p>
      {isMine && (
        <Link
          href="/feed"
          className="mt-2 flex h-9 items-center gap-2 rounded-field bg-base-content px-3 text-sm font-semibold text-base-100 transition hover:bg-base-content/85 active:scale-[0.98]"
        >
          <Compass className="size-4" strokeWidth={1.5} aria-hidden="true" />
          Explore the community
        </Link>
      )}
    </section>
  );
}
