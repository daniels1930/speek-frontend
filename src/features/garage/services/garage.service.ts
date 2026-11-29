import { api } from "@/shared/lib/api";
import type { GarageVehicle, VehicleStats } from "../types";

const id = (value: string) => encodeURIComponent(value);

export const garageService = {
  // Mis vehículos: el principal primero (lo ordena el backend)
  getUserVehicles(userId: string): Promise<GarageVehicle[]> {
    return api.get<GarageVehicle[]>(`/car/user/${id(userId)}`);
  },

  // Cuántos vehículos tengo en el Dream Garage (para el contador de la pestaña)
  async getDreamGarageCount(): Promise<number> {
    const saved = await api.get<unknown[]>("/saved-cars/me");
    return saved.length;
  },

  // Instaladas, planeadas y fotos de un vehículo (3 peticiones al tiempo)
  async getVehicleStats(carId: string): Promise<VehicleStats> {
    const [installed, planned, photos] = await Promise.all([
      api.get<unknown[]>(`/modifications/car/${id(carId)}/current`),
      api.get<unknown[]>(`/modifications/car/${id(carId)}/planned`),
      api.get<unknown[]>(`/car-photos/car/${id(carId)}`),
    ]);
    return { installed: installed.length, planned: planned.length, photos: photos.length };
  },

  setMainVehicle(carId: string): Promise<GarageVehicle> {
    return api.patch<GarageVehicle>(`/car/${id(carId)}/principal`);
  },

  deleteVehicle(carId: string): Promise<void> {
    return api.delete<void>(`/car/${id(carId)}`);
  },
};
