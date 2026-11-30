import type { VehicleType } from "@/features/feed/types";

export type { VehicleType };

// Un vehículo del usuario tal como lo devuelve GET /car/user/:userId (Car en el backend)
export interface GarageVehicle {
  id: string;
  created_at: string;
  user_id: string;
  garage_id: string | null;
  name: string | null;
  description: string | null;
  type: VehicleType;
  brand: string;
  model: string;
  generation: string | null;
  year: number | null;
  color: string | null;
  motor: string | null;
  potence: string | null;
  transmission: string | null;
  traction: string | null;
  kilometraje: number | null;
  photo: string | null;
  is_principal: boolean;
}

// Números de la tarjeta del vehículo principal (Figma: Main vehicle → Stats)
export interface VehicleStats {
  installed: number;
  planned: number;
  photos: number;
}

// Dueño del vehículo (datos públicos que vienen con GET /car/:id)
export interface VehicleOwner {
  id: string;
  name: string;
  username: string;
  picture: string | null;
}

// Foto de la galería del vehículo (CarPhotos en el backend)
export interface VehicleGalleryPhoto {
  id: string;
  photo_url: string;
}

// Una mejora del build (Modifications con su tipo del catálogo)
export interface VehicleMod {
  id: string;
  created_at: string;
  name: string | null;
  brand: string | null;
  price: string | null;
  install_date: string | null;
  status: "planned" | "installed";
  modification_catalog: {
    id: string;
    name: string;
    category: string | null;
  } | null;
}

// Perfil del vehículo: GET /car/:id trae dueño, galería y build
export interface VehicleProfile extends GarageVehicle {
  user: VehicleOwner;
  photos: VehicleGalleryPhoto[];
  modifications: VehicleMod[];
}

// Listas de saved-cars que usa el perfil: seguir el vehículo y el Dream Garage
export type SavedList = "following" | "dream_garage";

export interface SavedCarEntry {
  id: string;
  car_id: string;
  context: SavedList | "favorite";
}

export interface FollowEntry {
  id: string;
  follower_user_id: string;
  followed_user_id: string;
}
