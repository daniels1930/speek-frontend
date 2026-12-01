"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Building2, UserRound } from "lucide-react";
import Avatar from "@/components/avatar";
import { Card } from "@/components/Card";
import UserProfileLink from "@/components/UserProfileLink";
import { EmptyState } from "@/components/empty-state";
import { discoverService } from "../services/discover.service";
import type { DiscoverSearchResponse } from "../types";
import DiscoverSearchForm from "./DiscoverSearchForm";
import DiscoverVehicleCard from "./DiscoverVehicleCard";

type SearchCategory = "all" | "vehicles" | "users" | "brands";
type VehicleFilter = "all" | "carro" | "moto";

const EMPTY_RESULTS: DiscoverSearchResponse = {
  vehicles: [],
  users: [],
  brands: [],
};

type SearchRequest = {
  query: string;
  attempt: number;
  status: "success" | "error";
  results: DiscoverSearchResponse;
  error: string | null;
};

const CATEGORIES: { value: SearchCategory; label: string }[] = [
  { value: "all", label: "All" },
  { value: "vehicles", label: "Vehicles" },
  { value: "users", label: "People" },
  { value: "brands", label: "Brands" },
];

const VEHICLE_FILTERS: { value: VehicleFilter; label: string }[] = [
  { value: "all", label: "All vehicles" },
  { value: "carro", label: "Cars" },
  { value: "moto", label: "Motorcycles" },
];

function parseCategory(value: string | null): SearchCategory {
  if (value === "vehicles" || value === "users" || value === "brands") {
    return value;
  }
  return "all";
}

function parseVehicleFilter(value: string | null): VehicleFilter {
  if (value === "carro" || value === "moto") return value;
  return "all";
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Could not search right now.";
}

function SearchUserCard({
  userId,
  name,
  username,
  picture,
}: {
  userId: string;
  name: string;
  username: string;
  picture: string | null;
}) {
  return (
    <UserProfileLink
      userId={userId}
      className="block rounded-box focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <Card className="flex items-center gap-3 p-4 hover:bg-base-200">
        <Avatar name={name} src={picture} />
        <div className="min-w-0">
          <h3 className="truncate font-semibold text-base-content">{name}</h3>
          <p className="truncate text-sm text-base-content/65">@{username}</p>
        </div>
        <UserRound className="ml-auto size-5 shrink-0 text-base-content/50" aria-hidden="true" />
      </Card>
    </UserProfileLink>
  );
}

export default function SearchResultsPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.get("q")?.trim() ?? "";
  const category = parseCategory(searchParams.get("category"));
  const vehicleFilter = parseVehicleFilter(searchParams.get("vehicleType"));
  const [isPending, startTransition] = useTransition();
  const [attempt, setAttempt] = useState(0);
  const [request, setRequest] = useState<SearchRequest | null>(null);

  useEffect(() => {
    let active = true;

    if (!query) return;
    discoverService
      .search(query)
      .then((data) => {
        if (active) {
          setRequest({
            query,
            attempt,
            status: "success",
            results: data,
            error: null,
          });
        }
      })
      .catch((reason: unknown) => {
        if (active) {
          setRequest({
            query,
            attempt,
            status: "error",
            results: EMPTY_RESULTS,
            error: getErrorMessage(reason),
          });
        }
      });

    return () => {
      active = false;
    };
  }, [query, attempt]);

  const requestIsCurrent =
    request?.query === query && request.attempt === attempt;
  const loading = Boolean(query) && !requestIsCurrent;
  const error = requestIsCurrent ? request.error : null;
  const results =
    requestIsCurrent && request.status === "success"
      ? request.results
      : EMPTY_RESULTS;

  function updateParams(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (!value) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    }

    const queryString = params.toString();
    startTransition(() => {
      router.push(queryString ? `${pathname}?${queryString}` : pathname, {
        scroll: false,
      });
    });
  }

  function submitSearch(nextQuery: string) {
    updateParams({ q: nextQuery, category: null, vehicleType: null });
  }

  const filteredVehicles = results.vehicles.filter(
    (vehicle) => vehicleFilter === "all" || vehicle.type === vehicleFilter,
  );
  const totalCount =
    ((category === "all" || category === "vehicles")
      ? filteredVehicles.length
      : 0) +
    ((category === "all" || category === "users") ? results.users.length : 0) +
    ((category === "all" || category === "brands") ? results.brands.length : 0);
  const hasResults =
    ((category === "all" || category === "vehicles") &&
      filteredVehicles.length > 0) ||
    ((category === "all" || category === "users") &&
      results.users.length > 0) ||
    ((category === "all" || category === "brands") &&
      results.brands.length > 0);

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-5">
        <div>
          <p className="font-display text-sm font-bold tracking-[0.2em] text-primary uppercase">
            Discover
          </p>
          <h1 className="pt-2 text-3xl font-bold tracking-wide uppercase">
            Search
          </h1>
        </div>
        <DiscoverSearchForm
          key={query}
          initialQuery={query}
          onSearch={submitSearch}
        />
      </header>

      {!query ? (
        <EmptyState
          title="Search vehicles, people, and brands"
          description="Enter a search term to explore the Speek community."
        />
      ) : (
        <>
          <div className="flex flex-col gap-4">
            <div
              role="tablist"
              aria-label="Search result categories"
              className={`flex flex-wrap gap-2 ${isPending ? "opacity-70" : ""}`}
            >
              {CATEGORIES.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  role="tab"
                  aria-selected={category === item.value}
                  onClick={() =>
                    updateParams({
                      category: item.value === "all" ? null : item.value,
                    })
                  }
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                    category === item.value
                      ? "bg-primary text-primary-content"
                      : "border border-base-300 bg-base-200 text-base-content/75 hover:bg-base-300"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {(category === "all" || category === "vehicles") && (
              <div
                role="group"
                aria-label="Filter vehicles by type"
                className="flex flex-wrap gap-2"
              >
                {VEHICLE_FILTERS.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    aria-pressed={vehicleFilter === item.value}
                    onClick={() =>
                      updateParams({
                        vehicleType: item.value === "all" ? null : item.value,
                      })
                    }
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      vehicleFilter === item.value
                        ? "bg-base-content text-base-100"
                        : "border border-base-300 text-base-content/70 hover:bg-base-200"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <p aria-live="polite" className="text-sm text-base-content/65">
            {loading
              ? "Searching..."
              : error
                ? `Search failed for “${query}”`
                : `${totalCount} results for “${query}”`}
          </p>

          {error ? (
            <div role="alert" className="alert alert-error flex-wrap justify-between">
              <span>{error}</span>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setAttempt((current) => current + 1)}
              >
                Try again
              </button>
            </div>
          ) : loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="skeleton h-72 rounded-xl" />
              ))}
            </div>
          ) : !hasResults ? (
            <EmptyState
              title={`No results for “${query}”`}
              description="Try another search or clear the selected filters."
              action={
                <Link href="/discover" className="btn btn-sm btn-outline">
                  Back to Discover
                </Link>
              }
            />
          ) : (
            <div className="flex flex-col gap-10">
              {(category === "all" || category === "vehicles") &&
                filteredVehicles.length > 0 && (
                  <section className="flex flex-col gap-4">
                    <h2 className="font-display text-xl font-bold tracking-wide uppercase">
                      Vehicles
                    </h2>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {filteredVehicles.map((vehicle) => (
                        <DiscoverVehicleCard key={vehicle.id} vehicle={vehicle} />
                      ))}
                    </div>
                  </section>
                )}

              {(category === "all" || category === "users") &&
                results.users.length > 0 && (
                  <section className="flex flex-col gap-4">
                    <h2 className="font-display text-xl font-bold tracking-wide uppercase">
                      People
                    </h2>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {results.users.map((user) => (
                        <SearchUserCard
                          key={user.id}
                          userId={user.id}
                          name={user.name}
                          username={user.username}
                          picture={user.picture}
                        />
                      ))}
                    </div>
                  </section>
                )}

              {(category === "all" || category === "brands") &&
                results.brands.length > 0 && (
                  <section className="flex flex-col gap-4">
                    <h2 className="font-display text-xl font-bold tracking-wide uppercase">
                      Brands
                    </h2>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {results.brands.map((brand) => (
                        <button
                          key={brand.brand}
                          type="button"
                          onClick={() => submitSearch(brand.brand)}
                          className="text-left"
                        >
                          <Card className="flex items-center gap-3 p-4 transition-colors hover:bg-base-200">
                            <span className="flex size-10 items-center justify-center rounded-full bg-base-300">
                              <Building2 className="size-5" aria-hidden="true" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate font-semibold text-base-content">
                                {brand.brand}
                              </span>
                              <span className="text-sm text-base-content/65">
                                {brand.vehicles}{" "}
                                {brand.vehicles === 1 ? "vehicle" : "vehicles"}
                              </span>
                            </span>
                          </Card>
                        </button>
                      ))}
                    </div>
                  </section>
                )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
