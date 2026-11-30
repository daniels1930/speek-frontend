import { api } from "@/shared/lib/api";
import type { BuildMod, CatalogPart, ModPayload, ModPhotoType } from "../types";

const id = (value: string) => encodeURIComponent(value);

// Build de un vehículo: sus mejoras, el catálogo de piezas y las fotos antes / después
export const buildService = {
  // Instaladas y planeadas, con su pieza y sus fotos
  getMods(carId: string): Promise<BuildMod[]> {
    return api.get<BuildMod[]>(`/modifications/car/${id(carId)}/history`);
  },

  getCatalog(): Promise<CatalogPart[]> {
    return api.get<CatalogPart[]>("/modification-catalog");
  },

  createMod(carId: string, payload: ModPayload): Promise<BuildMod> {
    return api.post<BuildMod>("/modifications", {
      carId: Number(carId),
      ...payload,
    });
  },

  updateMod(modId: string, payload: Partial<ModPayload>): Promise<BuildMod> {
    return api.patch<BuildMod>(`/modifications/${id(modId)}`, payload);
  },

  // Planeada → instalada (si no tiene fecha, el backend pone la de hoy)
  installMod(modId: string): Promise<BuildMod> {
    return api.patch<BuildMod>(`/modifications/${id(modId)}/install`);
  },

  deleteMod(modId: string): Promise<void> {
    return api.delete<void>(`/modifications/${id(modId)}`);
  },

  addPhoto(
    modId: string,
    photoUrl: string,
    type: ModPhotoType,
  ): Promise<unknown> {
    return api.post("/modification-photos", {
      modificationId: Number(modId),
      photo_url: photoUrl,
      photo_type: type,
    });
  },

  deletePhoto(photoId: string): Promise<void> {
    return api.delete<void>(`/modification-photos/${id(photoId)}`);
  },
};
