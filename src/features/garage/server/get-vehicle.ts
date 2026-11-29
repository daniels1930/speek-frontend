import { cache } from "react";
import type { VehicleProfile } from "../types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

// Lee el vehículo desde el servidor (GET /car/:id es público, no necesita token).
// cache(): generateMetadata y la página piden el mismo vehículo una sola vez por visita.
// Devuelve null si no existe; si el backend falla, deja que la vista del cliente muestre el error
export const getVehicleForPage = cache(
  async (id: string): Promise<VehicleProfile | null | "error"> => {
    try {
      const res = await fetch(`${API_BASE_URL}/car/${encodeURIComponent(id)}`, {
        cache: "no-store",
      });
      if (res.status === 404 || res.status === 400) return null;
      if (!res.ok) return "error";
      return (await res.json()) as VehicleProfile;
    } catch {
      return "error";
    }
  },
);
