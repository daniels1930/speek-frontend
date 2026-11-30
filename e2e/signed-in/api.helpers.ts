import type { APIRequestContext, Page } from "@playwright/test";
import { API_URL } from "../auth.helpers";

// Ayudas para preparar y limpiar datos por la API (no por la pantalla): así cada prueba
// arranca igual y deja la base como estaba

/** Token de la sesión guardada por auth.setup.ts */
export async function sessionToken(page: Page) {
  await page.goto("/");
  const token = await page.evaluate(() => {
    const raw = window.localStorage.getItem("speek_session");
    return raw ? ((JSON.parse(raw) as { state?: { token?: string } }).state?.token ?? null) : null;
  });
  if (!token) throw new Error("No saved session: run the setup project first");
  return token;
}

export function api(request: APIRequestContext, token: string) {
  const headers = { Authorization: `Bearer ${token}` };
  const json = async <T>(response: Awaited<ReturnType<APIRequestContext["get"]>>) => {
    if (!response.ok()) throw new Error(`${response.url()} -> ${response.status()}`);
    return (await response.json()) as T;
  };

  return {
    /** Vehículo propio de prueba (nombre único) */
    async createVehicle(name: string) {
      const response = await request.post(`${API_URL}/car`, {
        headers,
        data: { name, type: "carro", brand: "Mazda", model: "MX-5", year: 2020 },
      });
      return json<{ id: string }>(response);
    },

    deleteVehicle(id: string) {
      return request.delete(`${API_URL}/car/${id}`, { headers });
    },

    /** Un vehículo del seed que no es del usuario de la sesión (Z Daily de juanes_z) */
    async seedVehicle(name = "Z Daily") {
      const cars = await json<{ id: string; name: string }[]>(await request.get(`${API_URL}/car`));
      const car = cars.find((item) => item.name === name);
      if (!car) throw new Error(`Seed vehicle "${name}" not found: load db/scripts/inserts.sql`);
      return car;
    },

    async myDreamGarage() {
      return json<{ id: string; car: { id: string } }[]>(
        await request.get(`${API_URL}/saved-cars/me?context=dream_garage`, { headers }),
      );
    },

    saveToDreamGarage(carId: string) {
      return request.post(`${API_URL}/saved-cars`, {
        headers,
        data: { carId: Number(carId), context: "dream_garage" },
      });
    },

    removeSaved(savedId: string) {
      return request.delete(`${API_URL}/saved-cars/${savedId}`, { headers });
    },

    async questionsOf(carId: string) {
      return json<{ id: string; titulo: string }[]>(await request.get(`${API_URL}/question/car/${carId}`));
    },

    deleteQuestion(questionId: string) {
      return request.delete(`${API_URL}/question/${questionId}`, { headers });
    },
  };
}

/** Texto único para que las pruebas se puedan correr muchas veces */
export const unique = (prefix: string) => `${prefix} ${Date.now().toString(36)}`;
