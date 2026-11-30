import { api } from "@/shared/lib/api";
import type { DreamEntry, DreamGarageOwner } from "../types";

const id = (value: string) => encodeURIComponent(value);

export const dreamGarageService = {
  // Mi Dream Garage, del más reciente al más viejo
  getMine(): Promise<DreamEntry[]> {
    return api.get<DreamEntry[]>("/saved-cars/me?context=dream_garage");
  },

  // Dream Garage de otro usuario (público)
  getByUser(userId: string): Promise<DreamEntry[]> {
    return api.get<DreamEntry[]>(
      `/saved-cars/user/${id(userId)}?context=dream_garage`,
    );
  },

  // Nombre y usuario del dueño para el título de la vista pública
  getOwner(userId: string): Promise<DreamGarageOwner> {
    return api.get<DreamGarageOwner>(`/users/${id(userId)}`);
  },

  save(carId: string): Promise<{ id: string; created_at: string }> {
    return api.post("/saved-cars", {
      carId: Number(carId),
      context: "dream_garage",
    });
  },

  remove(savedId: string): Promise<void> {
    return api.delete<void>(`/saved-cars/${id(savedId)}`);
  },
};
