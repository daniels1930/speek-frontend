import { cacheLife } from "next/cache";
import type { VehicleProfile } from "../types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

// Lee el vehículo desde el servidor (GET /car/:id es público, no necesita token).
// "use cache" por unos segundos: la metadata y la página lo piden una sola vez y no queda viejo.
// Devuelve null si no existe; si el backend falla, la vista del cliente muestra el error
export async function getVehicleForPage(id: string): Promise<VehicleProfile | null | "error"> {
  "use cache";
  cacheLife("seconds");
  try {
    const res = await fetch(`${API_BASE_URL}/car/${encodeURIComponent(id)}`);
    if (res.status === 404 || res.status === 400) return null;
    if (!res.ok) return "error";
    return (await res.json()) as VehicleProfile;
  } catch {
    return "error";
  }
}
