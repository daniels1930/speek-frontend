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
