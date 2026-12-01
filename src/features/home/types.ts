import type { PublicUser } from "@/shared/types/user";

export type ShowcaseVehicleType = "carro" | "moto";

type ShowcaseModification = {
  id: string;
  name: string | null;
  status: "planned" | "installed";
  modification_catalog?: { name: string | null } | null;
};

/** Vehicle returned by GET /car/featured and GET /car/popular-builds (public endpoints) */
export type ShowcaseCar = {
  id: string;
  created_at: string;
  name: string | null;
  type: ShowcaseVehicleType;
  brand: string;
  model: string;
  year: number | null;
  potence: string | null;
  photo: string | null;
  user: PublicUser;
  modifications?: ShowcaseModification[];
  /** Only in /car/featured: times the community saved it */
  saves_count?: number;
  /** Only in /car/popular-builds: likes of the posts about this vehicle */
  likes_count?: number;
};

/** GET /car/featured without type returns cars and motorbikes apart */
export type FeaturedResponse = {
  carros: ShowcaseCar[];
  motos: ShowcaseCar[];
};

/** Already formatted data that a showcase card prints */
export type ShowcaseCardData = {
  id: string;
  href: string;
  type: ShowcaseVehicleType;
  title: string;
  subtitle: string;
  highlight: string | null;
  userId: string | null;
  username: string;
  likes: number;
  photo: string | null;
  fallbackPhoto: string;
};
