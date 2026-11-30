import { api } from "@/shared/lib/api";
import type {
  FollowEntry,
  GarageVehicle,
  SavedCarEntry,
  SavedList,
  VehicleProfile,
} from "../types";
import type { VehiclePayload } from "../vehicle-form";

const id = (value: string) => encodeURIComponent(value);

// Perfil y edición de un vehículo, más seguir / guardar desde el perfil
export const vehicleService = {
  // Vehículo con dueño, galería y build (GET /car/:id es público)
  getVehicle(carId: string): Promise<VehicleProfile> {
    return api.get<VehicleProfile>(`/car/${id(carId)}`);
  },

  // Solo el dueño puede editarlo (lo revisa el backend)
  updateVehicle(
    carId: string,
    payload: Partial<Record<keyof VehiclePayload, unknown>>,
  ): Promise<GarageVehicle> {
    return api.patch<GarageVehicle>(`/car/${id(carId)}`, payload);
  },

  deleteVehiclePhoto(photoId: string): Promise<void> {
    return api.delete<void>(`/car-photos/${id(photoId)}`);
  },

  // Primera foto de una mejora (para las tarjetas de Latest installed)
  async getModificationPhoto(modId: string): Promise<string | null> {
    const photos = await api.get<{ photo_url: string }[]>(
      `/modification-photos/modification/${id(modId)}`,
    );
    return photos[0]?.photo_url ?? null;
  },

  // ¿Ya lo tengo en esa lista? Devuelve la fila (para poder quitarla) o null
  async findMySaved(
    carId: string,
    list: SavedList,
  ): Promise<SavedCarEntry | null> {
    const saved = await api.get<(SavedCarEntry & { car?: { id: string } })[]>(
      `/saved-cars/me?context=${list}`,
    );
    return (
      saved.find((entry) => (entry.car_id ?? entry.car?.id) === carId) ?? null
    );
  },

  saveVehicle(carId: string, list: SavedList): Promise<SavedCarEntry> {
    return api.post<SavedCarEntry>("/saved-cars", {
      carId: Number(carId),
      context: list,
    });
  },

  unsaveVehicle(savedId: string): Promise<void> {
    return api.delete<void>(`/saved-cars/${id(savedId)}`);
  },

  // ¿Sigo al dueño? Devuelve la fila de followers o null
  async findMyFollow(
    myId: string,
    ownerId: string,
  ): Promise<FollowEntry | null> {
    const follows = await api.get<FollowEntry[]>(
      `/followers?follower_user_id=${id(myId)}`,
    );
    return (
      follows.find((follow) => follow.followed_user_id === ownerId) ?? null
    );
  },

  followUser(userId: string): Promise<FollowEntry> {
    return api.post<FollowEntry>("/followers", { followed_user_id: userId });
  },

  unfollowUser(followId: string): Promise<void> {
    return api.delete<void>(`/followers/${id(followId)}`);
  },
};
