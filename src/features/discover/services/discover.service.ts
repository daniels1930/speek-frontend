import { api } from "@/shared/lib/api";
import type {
  DiscoverSearchResponse,
  FeaturedVehicles,
  RecentPost,
} from "../types";
import type { BuildSummary } from "@/features/feed/types";

export const discoverService = {
  getPopularBuilds(limit = 6): Promise<BuildSummary[]> {
    return api.get<BuildSummary[]>(`/car/popular-builds?limit=${limit}`);
  },

  getFeaturedVehicles(limit = 3): Promise<FeaturedVehicles> {
    return api.get<FeaturedVehicles>(`/car/featured?limit=${limit}`);
  },

  getRecentPosts(): Promise<RecentPost[]> {
    return api.get<RecentPost[]>("/post");
  },

  search(query: string): Promise<DiscoverSearchResponse> {
    return api.get<DiscoverSearchResponse>(
      `/car/search?q=${encodeURIComponent(query.trim())}`,
    );
  },
};
