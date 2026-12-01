import { api } from "@/shared/lib/api";
import type { FeaturedResponse, ShowcaseCar, ShowcaseCardData } from "../types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

// Figma photos, used when a vehicle has no photo or its photo does not load
// split by type, so a car never gets a motorbike photo
const FALLBACK_PHOTOS = {
  featured: { carro: ["m4", "gt3", "r8"], moto: ["rosso-zx", "panigale-v4"] },
  builds: { carro: ["mustang", "m3"], moto: ["nero", "panigale-race", "oro"] },
};

function fallbackPhoto(section: "featured" | "builds", type: ShowcaseCar["type"], index: number) {
  const photos = FALLBACK_PHOTOS[section][type === "moto" ? "moto" : "carro"];
  return `/images/landing/${photos[index % photos.length]}.jpg`;
}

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
    userId: car.user.id,
    username: car.user.username,
    likes: car.saves_count ?? 0,
    photo: car.photo,
    fallbackPhoto: fallbackPhoto("featured", car.type, index),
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
    userId: car.user.id,
    username: car.user.username,
    likes: car.likes_count ?? 0,
    photo: car.photo,
    fallbackPhoto: fallbackPhoto("builds", car.type, index),
  };
}

// Cards of the Figma (01 · Home). The bento needs 5 cards: when the backend has fewer vehicles, these examples
// fill the empty spots so the section looks like the design. They open Discover, not a real vehicle
const example = (
  id: string, type: ShowcaseCardData["type"], title: string, subtitle: string, highlight: string, username: string, likes: number, photo: string,
): ShowcaseCardData => ({ id: `figma-${id}`, href: "/discover", type, title, subtitle, highlight, userId: null, username, likes, photo: null, fallbackPhoto: `/images/landing/${photo}.jpg` });

export const FIGMA_EXAMPLES: Record<"featured" | "builds", ShowcaseCardData[]> = {
  featured: [
    example("m4", "carro", "M4 Competition · 2021", "Stage 2 · 12 mods · Medellín", "510 HP · Angel eyes", "juanes_", 214, "m4"),
    example("zx", "moto", "Rosso ZX · 2023", "Stage 1 · 6 mods · Bogotá", "130 HP · Full fairing", "valen.moto", 96, "rosso-zx"),
    example("gt3", "carro", "911 GT3 · 2022", "Track build · 9 mods · Medellín", "502 HP · Swan neck wing", "camilo.gt", 342, "gt3"),
    example("v4", "moto", "Panigale V4 · 2022", "Stage 2 · 8 mods · Cali", "214 HP · Akrapovic", "sofi_rides", 188, "panigale-v4"),
    example("r8", "carro", "R8 V10 · 2020", "Stage 1 · 5 mods · Medellín", "610 HP · Air ride", "steve.r8", 157, "r8"),
  ],
  builds: [
    example("nero", "moto", "Street setup · Nero", "14 mods · Updated 2 d ago", "Matte wrap · Carbon", "dani.nero", 226, "nero"),
    example("mustang", "carro", "Track setup · Mustang GT", "11 mods · Updated 3 d ago", "Coilovers · Stripes", "mateo_gt", 173, "mustang"),
    example("race", "moto", "Race setup · Panigale", "9 mods · Updated 1 w ago", "Slicks · Quickshifter", "ducati.mde", 141, "panigale-race"),
    example("m3", "carro", "Daily setup · M3", "6 mods · Updated 4 d ago", "Wheels · Tint", "lau.m3", 119, "m3"),
    example("oro", "moto", "Show setup · Oro", "18 mods · Updated today", "Gold frame · Custom", "oro.custom", 408, "oro"),
  ],
};

/** Real cards first, then Figma examples (in the same slots as the design) until there are 5 */
export function fillWithExamples(cards: ShowcaseCardData[], layout: "featured" | "builds"): ShowcaseCardData[] {
  if (cards.length >= 5) return cards;
  return [...cards, ...FIGMA_EXAMPLES[layout].slice(cards.length, 5)];
}
