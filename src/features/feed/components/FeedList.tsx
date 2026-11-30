import type { ReactNode } from "react";
import { EmptyState, ErrorState } from "@/components";
import type { BuildSummary, Post, VehicleSummary } from "../types";
import BuildCard from "./BuildCard";
import PostCard from "./PostCard";
import VehicleCard from "./VehicleCard";

type FeedListProps = {
  /** Tipo de tarjeta a mostrar: define si usa 4 columnas (posts/vehicles) o 3 columnas (builds) */
  type?: "posts" | "vehicles" | "builds";
  posts?: Post[];
  vehicles?: VehicleSummary[];
  builds?: BuildSummary[];
  loading: boolean;
  error: string | null;
  onOpenPost?: (post: Post) => void;
  onOpenVehicle?: (vehicle: VehicleSummary) => void;
  onFollowVehicle?: (vehicle: VehicleSummary) => void;
  onOpenBuild?: (build: BuildSummary) => void;
  renderFooter?: (post: Post) => ReactNode;
};

export function FeedList({
  type = "posts",
  posts = [],
  vehicles = [],
  builds = [],
  loading,
  error,
  onOpenPost,
  onOpenVehicle,
  onFollowVehicle,
  onOpenBuild,
  renderFooter,
}: FeedListProps) {
  // Posts en una sola columna de 760 px, como el Figma; builds de a 3 y vehículos de a 4
  const gridClasses = {
    posts: "mx-auto flex w-full max-w-190 flex-col gap-6",
    builds: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
    vehicles: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
  }[type];

  const skeletonCount = type === "vehicles" ? 4 : 3;

  if (loading) {
    return (
      <div className={gridClasses} aria-busy="true">
        {Array.from({ length: skeletonCount }).map((_, i) => (
          <div key={i} className="skeleton h-72 rounded-xl" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState message={error} />
    );
  }

  // Lista de Builds (3 columnas)
  if (type === "builds") {
    if (builds.length === 0) {
      return (
        <p className="py-16 text-center text-sm opacity-60">
          No popular builds yet.
        </p>
      );
    }

    return (
      <div className={gridClasses}>
        {builds.map((build, index) => (
          <BuildCard
            key={build.id}
            build={build}
            rank={index + 1}
            onOpen={onOpenBuild}
          />
        ))}
      </div>
    );
  }

  // Lista de Vehículos destacados (4 columnas)
  if (type === "vehicles") {
    if (vehicles.length === 0) {
      return (
        <p className="py-16 text-center text-sm opacity-60">
          No featured vehicles yet.
        </p>
      );
    }

    return (
      <div className={gridClasses}>
        {vehicles.map((vehicle) => (
          <VehicleCard
            key={vehicle.id}
            vehicle={vehicle}
            onFollow={onFollowVehicle}
            onOpen={onOpenVehicle}
          />
        ))}
      </div>
    );
  }

  // Por defecto: lista de Posts (una columna)
  if (posts.length === 0) {
    return (
      <EmptyState
        title="No posts yet"
        description="Community posts will appear here when they are available."
      />
    );
  }

  return (
    <div className={gridClasses}>
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          onOpen={onOpenPost}
          footer={renderFooter?.(post)}
        />
      ))}
    </div>
  );
}