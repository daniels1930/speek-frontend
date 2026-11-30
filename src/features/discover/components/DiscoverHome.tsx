"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { EmptyState } from "@/components/empty-state";
import { FeedList } from "@/features/feed";
import type { BuildSummary, VehicleSummary } from "@/features/feed/types";
import { discoverService } from "../services/discover.service";
import type { FeaturedVehicles, RecentPost } from "../types";
import DiscoverSearchForm from "./DiscoverSearchForm";
import DiscoverVehicleCard from "./DiscoverVehicleCard";
import RecentPostCard from "./RecentPostCard";

const EMPTY_FEATURED: FeaturedVehicles = { carros: [], motos: [] };
type SectionLoading = { builds: boolean; vehicles: boolean; posts: boolean };
type SectionErrors = {
  builds: string | null;
  vehicles: string | null;
  posts: string | null;
};

const INITIAL_LOADING: SectionLoading = {
  builds: true,
  vehicles: true,
  posts: true,
};
const EMPTY_ERRORS: SectionErrors = {
  builds: null,
  vehicles: null,
  posts: null,
};

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Could not load this section.";
}

function SectionError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div role="alert" className="alert alert-error flex-wrap justify-between">
      <span>{message}</span>
      <button type="button" className="btn btn-sm" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}

export default function DiscoverHome() {
  const router = useRouter();
  const [popularBuilds, setPopularBuilds] = useState<BuildSummary[]>([]);
  const [featuredVehicles, setFeaturedVehicles] =
    useState<FeaturedVehicles>(EMPTY_FEATURED);
  const [recentPosts, setRecentPosts] = useState<RecentPost[]>([]);
  const [loading, setLoading] = useState<SectionLoading>(INITIAL_LOADING);
  const [errors, setErrors] = useState<SectionErrors>(EMPTY_ERRORS);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadDiscoverData() {
      const [buildsResult, vehiclesResult, postsResult] =
        await Promise.allSettled([
          discoverService.getPopularBuilds(),
          discoverService.getFeaturedVehicles(),
          discoverService.getRecentPosts(),
        ]);

      if (!active) return;

      if (buildsResult.status === "fulfilled") {
        setPopularBuilds(buildsResult.value);
      } else {
        setErrors((current) => ({
          ...current,
          builds: errorMessage(buildsResult.reason),
        }));
      }

      if (vehiclesResult.status === "fulfilled") {
        setFeaturedVehicles(vehiclesResult.value);
      } else {
        setErrors((current) => ({
          ...current,
          vehicles: errorMessage(vehiclesResult.reason),
        }));
      }

      if (postsResult.status === "fulfilled") {
        setRecentPosts(postsResult.value.slice(0, 6));
      } else {
        setErrors((current) => ({
          ...current,
          posts: errorMessage(postsResult.reason),
        }));
      }

      setLoading({ builds: false, vehicles: false, posts: false });
    }

    void loadDiscoverData();
    return () => {
      active = false;
    };
  }, [attempt]);

  const vehicles: VehicleSummary[] = [
    ...featuredVehicles.carros,
    ...featuredVehicles.motos,
  ];
  function retry() {
    setLoading({ builds: true, vehicles: true, posts: true });
    setErrors(EMPTY_ERRORS);
    setAttempt((current) => current + 1);
  }

  return (
    <div className="flex flex-col gap-12">
      <header className="flex flex-col gap-6">
        <span className="h-1 w-14 rounded-full bg-primary" />
        <div>
          <p className="font-display text-sm font-bold tracking-[0.2em] text-primary uppercase">
            Explore Speek
          </p>
          <h1 className="pt-2 text-[40px] leading-tight font-bold tracking-[-0.48px] uppercase italic lg:text-5xl">
            Discover
          </h1>
          <p className="max-w-2xl pt-3 text-lg leading-7 text-base-content/70">
            Find inspiring builds, vehicles, and stories from the community.
          </p>
        </div>
        <DiscoverSearchForm
          onSearch={(query) =>
            router.push(`/search?q=${encodeURIComponent(query)}`)
          }
        />
      </header>

      <section className="flex flex-col gap-5">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-wide uppercase">
            Popular builds
          </h2>
          <p className="mt-1 text-sm text-base-content/65">
            Builds getting the most attention from the community.
          </p>
        </div>
        {errors.builds ? (
          <SectionError message={errors.builds} onRetry={retry} />
        ) : (
          <FeedList
            type="builds"
            builds={popularBuilds}
            loading={loading.builds}
            error={null}
          />
        )}
      </section>

      <section className="flex flex-col gap-5">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-wide uppercase">
            Featured vehicles
          </h2>
          <p className="mt-1 text-sm text-base-content/65">
            Vehicles saved most often by the community.
          </p>
        </div>
        {errors.vehicles ? (
          <SectionError message={errors.vehicles} onRetry={retry} />
        ) : loading.vehicles ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="skeleton h-80 rounded-xl" />
            ))}
          </div>
        ) : vehicles.length === 0 ? (
          <EmptyState
            title="No featured vehicles yet"
            description="Check back soon to see vehicles the community is saving."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {vehicles.map((vehicle) => (
              <DiscoverVehicleCard key={vehicle.id} vehicle={vehicle} />
            ))}
          </div>
        )}
      </section>

      <section className="flex flex-col gap-5">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-wide uppercase">
            Recent posts
          </h2>
          <p className="mt-1 text-sm text-base-content/65">
            The latest stories shared by the community.
          </p>
        </div>
        {errors.posts ? (
          <SectionError message={errors.posts} onRetry={retry} />
        ) : loading.posts ? (
          <div className="mx-auto flex w-full max-w-190 flex-col gap-4" aria-busy="true">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="skeleton h-72 rounded-xl" />
            ))}
          </div>
        ) : recentPosts.length === 0 ? (
          <EmptyState
            title="No recent posts yet"
            description="There are no community posts to show right now."
          />
        ) : (
          <div className="mx-auto flex w-full max-w-190 flex-col gap-4">
            {recentPosts.map((post) => (
              <RecentPostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
