import { api } from "@/shared/lib/api";
import type { FeaturedResponse, ShowcaseCar, ShowcaseCardData } from "../types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

// Figma photos, used when a vehicle has no photo or its photo does not load
const FEATURED_PHOTOS = ["m4", "rosso-zx", "gt3", "panigale-v4", "r8"].map((name) => `/images/landing/${name}.jpg`);
const BUILD_PHOTOS = ["nero", "mustang", "panigale-race", "m3", "oro"].map((name) => `/images/landing/${name}.jpg`);

// Public endpoints: the landing reads them on the server, without a token
async function getPublic<T>(endpoint: string): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${endpoint}`);
  if (!res.ok) throw new Error("Could not load this section. Please try again later.");
  return res.json();
}

export const showcaseService = {
  /** Most saved cars and motorbikes, mixed by popularity */
  async getFeatured(limit = 5): Promise<ShowcaseCardData[]> {
    const { carros, motos } = await getPublic<FeaturedResponse>(`/car/featured?limit=${limit}`);
    const mixed = [...carros, ...motos]
      .sort((a, b) => (b.saves_count ?? 0) - (a.saves_count ?? 0))
      .slice(0, limit);
    return mixed.map((car, index) => toFeaturedCard(car, index));
  },

  /** Vehicles with mods, ordered by likes and comments. Called again with a bigger limit for "Load more" */
  async getPopularBuilds(limit = 5): Promise<ShowcaseCardData[]> {
    const builds = await api.get<ShowcaseCar[]>(`/car/popular-builds?limit=${limit}`);
    return builds.map((car, index) => toBuildCard(car, index));
  },

  /** Server version of getPopularBuilds (the api client reads the session store, which only exists in the browser) */
  async getPopularBuildsOnServer(limit = 5): Promise<ShowcaseCardData[]> {
    const builds = await getPublic<ShowcaseCar[]>(`/car/popular-builds?limit=${limit}`);
    return builds.map((car, index) => toBuildCard(car, index));
  },
};

function modNames(car: ShowcaseCar): string[] {
  return (car.modifications ?? [])
    .map((mod) => mod.name ?? mod.modification_catalog?.name ?? null)
    .filter((name): name is string => Boolean(name));
}

function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

function updatedAgo(isoDate: string) {
  const days = Math.floor((Date.now() - new Date(isoDate).getTime()) / 86_400_000);
  if (days < 1) return "Updated today";
  if (days < 7) return `Updated ${days} d ago`;
  if (days < 30) return `Updated ${Math.floor(days / 7)} w ago`;
  return `Updated ${Math.floor(days / 30)} mo ago`;
}

// Figma: "M4 COMPETITION · 2021" / "Stage 2 · 12 mods · Medellín" / "510 HP · ANGEL EYES"
function toFeaturedCard(car: ShowcaseCar, index: number): ShowcaseCardData {
  const mods = modNames(car);
  return {
    id: car.id,
    href: `/vehicles/${car.id}`,
    type: car.type,
    title: [car.model, car.year].filter(Boolean).join(" · "),
    subtitle: [car.brand, plural(car.modifications?.length ?? 0, "mod"), car.name].filter(Boolean).join(" · "),
    highlight: [car.potence, mods[0]].filter(Boolean).join(" · ") || null,
    username: car.user.username,
    likes: car.saves_count ?? 0,
    photo: car.photo,
    fallbackPhoto: FEATURED_PHOTOS[index % FEATURED_PHOTOS.length],
  };
}

// Figma: "STREET SETUP · NERO" / "14 mods · Updated 2 d ago" / "MATTE WRAP · CARBON"
function toBuildCard(car: ShowcaseCar, index: number): ShowcaseCardData {
  const mods = modNames(car);
  return {
    id: car.id,
    href: `/vehicles/${car.id}/build`,
    type: car.type,
    title: [car.name ?? car.brand, car.model].filter(Boolean).join(" · "),
    subtitle: `${plural(mods.length, "mod")} · ${updatedAgo(car.created_at)}`,
    highlight: mods.slice(0, 2).join(" · ") || null,
    username: car.user.username,
    likes: car.likes_count ?? 0,
    photo: car.photo,
    fallbackPhoto: BUILD_PHOTOS[index % BUILD_PHOTOS.length],
  };
}
