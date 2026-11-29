import type { GarageVehicle, VehicleOwner } from "@/features/garage/types";

// Vehículo guardado: GET /saved-cars/... trae el dueño y los números para la tarjeta
export interface DreamCar extends GarageVehicle {
  user: VehicleOwner;
  /** Mejoras del build (instaladas y planeadas) */
  mods_count: number;
  installed_count: number;
  /** En cuántos Dream Garage está */
  dream_count: number;
}

// Una fila del Dream Garage (SavedCars con context dream_garage)
export interface DreamEntry {
  id: string;
  created_at: string;
  car: DreamCar;
}

// Dueño del Dream Garage que se está viendo (perfil público)
export interface DreamGarageOwner {
  id: string;
  name: string;
  username: string;
}

export type DreamFilter = "all" | "carro" | "moto";
export type DreamSort = "recent" | "oldest" | "mods" | "name";
export type DreamView = "grid" | "list";
