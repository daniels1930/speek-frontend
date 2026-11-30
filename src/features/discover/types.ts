import type { PostMedia, VehicleSummary } from "@/features/feed/types";
import type { PublicUser } from "@/shared/types/user";

export type FeaturedVehicles = {
  carros: VehicleSummary[];
  motos: VehicleSummary[];
};

export type SearchBrand = {
  brand: string;
  vehicles: number;
};

export type DiscoverSearchResponse = {
  vehicles: VehicleSummary[];
  users: PublicUser[];
  brands: SearchBrand[];
};

export type RecentPost = {
  id: string;
  created_at: string;
  description: string | null;
  user: PublicUser;
  car: Pick<VehicleSummary, "type" | "brand" | "model"> | null;
  group: { name: string } | null;
  media: PostMedia[];
};
