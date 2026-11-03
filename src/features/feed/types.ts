import type { PublicUser } from "@/shared/types/user";

export type PostMedia = {
  id: string;
  media_url: string;
  media_type: "photo" | "video";
};

// Solo los datos del vehículo y del grupo que muestra una publicación
export type PostCar = {
  id: string;
  user_id: string;
  type: VehicleType;
  name: string | null;
  brand: string;
  model: string;
  year: number | null;
  photo: string | null;
};

export type PostGroup = {
  id: string;
  name: string;
  photo: string | null;
};

// Una publicación del feed
export type Post = {
  id: string;
  created_at: string;
  description: string | null;
  user: PublicUser;
  car: PostCar | null;
  group: PostGroup | null;
  media: PostMedia[];
  likes_count: number;
  comments_count: number;
  liked_by_me: boolean;
};

// Valores del enum CarType en Car (car.entity.ts)
export type VehicleType = "carro" | "moto";

// Valores del enum ModificationStatus en Modifications (modifications.entity.ts)
export type ModificationStatus = "planned" | "installed";

// Resumen de una modificación del vehículo (Modifications en el backend)
export interface VehicleModification {
  id: string;
  status: ModificationStatus;
}

// Datos de un vehículo para VehicleCard (basado en Car y findFeatured del backend)
export interface VehicleSummary {
  id: string;
  name: string | null;
  type: VehicleType;
  brand: string;
  model: string;
  generation: string | null;
  year: number | null;
  motor: string | null;
  potence: string | null;
  transmission: string | null;
  traction: string | null;
  photo: string | null;
  user: PublicUser;
  // Devuelto por findFeatured en el backend (cantidad de veces guardado/seguido)
  saves_count?: number;
  // Relación opcional con las modificaciones del vehículo
  modifications?: VehicleModification[];

  // --- Campos del Figma que NO existen en Car ni en findFeatured del backend ---
  /** Etapa de preparación (ej. "Stage 2"); no existe columna en Car */
  stage?: string | null;
  /** Cantidad de modificaciones si no viene el arreglo modifications en findFeatured */
  mods_count?: number;
  /** Ciudad o ubicación (ej. "Medellín"); no existe en Car ni en User */
  city?: string | null;
  /** Torque (ej. "270 LB-FT"); Car tiene potence, motor y transmission, pero no torque */
  torque?: string | null;
  /** Likes directos al vehículo; en el backend Likes es de Post y findFeatured devuelve saves_count */
  likes_count?: number;
}

// Datos de un proyecto para BuildCard (basado en Car y findPopularBuilds del backend)
export interface BuildSummary {
  id: string;
  name: string | null;
  type: VehicleType;
  brand: string;
  model: string;
  generation: string | null;
  year: number | null;
  photo: string | null;
  user: PublicUser;
  // findPopularBuilds incluye la relación modifications y calcula likes_count y comments_count
  modifications?: VehicleModification[];
  likes_count: number;
  comments_count?: number;

  // --- Campos opcionales si no se envía el arreglo modifications completo ---
  /** Cantidad de modificaciones con status 'installed' (si no se calcula desde modifications) */
  installed_count?: number;
  /** Total de modificaciones del build (si no se calcula desde modifications) */
  modifications_count?: number;
}
