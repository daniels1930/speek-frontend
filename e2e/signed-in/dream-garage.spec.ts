import { expect, test } from "@playwright/test";
import { api, sessionToken } from "./api.helpers";

// Daniels · test/e2e-garage. Dream Garage: guardar un vehículo de otra persona desde su perfil,
// verlo en el Dream Garage y quitarlo. Al final se deja la lista como estaba

test.describe("Dream Garage", () => {
  // Las dos pruebas usan el mismo vehículo: van una detrás de otra
  test.describe.configure({ mode: "serial" });

  let client: ReturnType<typeof api>;
  let car: { id: string; name: string };
  // ¿Ya estaba guardado antes de la prueba? (el seed lo trae para santi_dream)
  let wasSaved = false;

  test.beforeEach(async ({ page, request }) => {
    client = api(request, await sessionToken(page));
    car = await client.seedVehicle();
    // La prueba arranca con el vehículo fuera del Dream Garage
    const entry = (await client.myDreamGarage()).find((item) => String(item.car.id) === String(car.id));
    wasSaved = Boolean(entry);
    if (entry) await client.removeSaved(entry.id);
  });

  test.afterEach(async () => {
    const entry = (await client.myDreamGarage()).find((item) => String(item.car.id) === String(car.id));
    if (wasSaved && !entry) await client.saveToDreamGarage(car.id);
    if (!wasSaved && entry) await client.removeSaved(entry.id);
  });

  test("guarda un vehículo desde su perfil, lo ve en el Dream Garage y lo quita", async ({ page }) => {
    // 1. Desde el perfil del vehículo: Add to Dream Garage
    await page.goto(`/vehicles/${car.id}`);
    await page.getByRole("button", { name: "Add to Dream Garage" }).click();
    await expect(page.getByText("Added to your Dream Garage")).toBeVisible();
    await expect(page.getByRole("button", { name: "In your Dream Garage" })).toBeVisible();

    // 2. Es el último guardado: sale destacado arriba del Dream Garage
    await page.goto("/dream-garage");
    const featured = page.getByRole("region", { name: "Latest saved" });
    await expect(featured.getByRole("heading", { name: car.name })).toBeVisible();
    await expect(featured.getByRole("link", { name: /View vehicle/ })).toHaveAttribute("href", `/vehicles/${car.id}`);

    // 3. Quitar con el corazón: pide confirmar y desaparece al instante
    await featured.getByRole("button", { name: `Remove ${car.name} from your Dream Garage` }).click();
    const confirm = page.getByRole("alertdialog");
    await expect(confirm.getByRole("heading", { name: "Remove from Dream Garage?" })).toBeVisible();
    await confirm.getByRole("button", { name: "Remove" }).click();

    await expect(page.getByText("Removed from your Dream Garage")).toBeVisible();
    await expect(page.getByRole("heading", { name: car.name })).toHaveCount(0);

    // 4. El backend también lo quitó
    const saved = await client.myDreamGarage();
    expect(saved.some((item) => String(item.car.id) === String(car.id))).toBe(false);
  });

  test("si el backend falla al quitar, la tarjeta vuelve a su lugar", async ({ page }) => {
    await client.saveToDreamGarage(car.id);
    await page.goto("/dream-garage");
    const featured = page.getByRole("region", { name: "Latest saved" });
    await expect(featured.getByRole("heading", { name: car.name })).toBeVisible();

    // El DELETE responde con error
    await page.route("**/saved-cars/*", (route) =>
      route.request().method() === "DELETE"
        ? route.fulfill({ status: 500, json: { message: "Server error" } })
        : route.continue(),
    );

    await featured.getByRole("button", { name: `Remove ${car.name} from your Dream Garage` }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Remove" }).click();

    // Avisa el error y el vehículo sigue en el Dream Garage
    await expect(page.getByText(`Could not remove ${car.name}. Try again.`)).toBeVisible();
    await expect(page.getByRole("heading", { name: car.name })).toBeVisible();
  });
});
