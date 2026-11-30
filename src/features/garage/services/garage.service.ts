import { api } from "@/shared/lib/api";
import type { GarageVehicle, VehicleStats } from "../types";
import type { VehiclePayload } from "../vehicle-form";

const id = (value: string) => encodeURIComponent(value);

export const garageService = {
  // Mis vehículos: el principal primero (lo ordena el backend)
  getUserVehicles(userId: string): Promise<GarageVehicle[]> {
    return api.get<GarageVehicle[]>(`/car/user/${id(userId)}`);
  },

  // Cuántos vehículos tengo en el Dream Garage (para el contador de la pestaña)
  async getDreamGarageCount(): Promise<number> {
    const saved = await api.get<unknown[]>("/saved-cars/me?context=dream_garage");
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

  createVehicle(payload: VehiclePayload): Promise<GarageVehicle> {
    return api.post<GarageVehicle>("/car", payload);
  },

  // Sube la imagen (POST /uploads) y devuelve la URL que se guarda en photo o en la galería
  async uploadImage(file: File): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);
    const { url } = await api.upload<{ id: string; url: string }>("/uploads", formData);
    return url;
  },

  // Foto de la galería: se guarda la URL que devolvió uploadImage
  addVehiclePhoto(carId: string, photoUrl: string): Promise<unknown> {
    return api.post("/car-photos", { carId: Number(carId), photo_url: photoUrl });
  },

  deleteVehicle(carId: string): Promise<void> {
    return api.delete<void>(`/car/${id(carId)}`);
  },
};
