import { expect, test } from "@playwright/test";
import { api, sessionToken, unique } from "./api.helpers";

// Daniels · test/e2e-garage. Empieza con la sesión guardada por auth.setup.ts (santi_dream).
// Necesita el backend corriendo en local con el seed cargado

test.describe("Garaje", () => {
  // Vehículos creados en cada prueba: se borran al final para no ensuciar el garaje de demo
  const created: string[] = [];

  test.afterEach(async ({ page, request }) => {
    const client = api(request, await sessionToken(page));
    for (const id of created.splice(0)) await client.deleteVehicle(id);
  });

  test("agrega un vehículo y lo ve en su garaje y en su perfil", async ({ page }) => {
    const name = unique("E2E Daily");

    await page.goto("/garage/new");
    await page.getByLabel("Vehicle name").fill(name);
    await page.getByLabel("Brand").fill("Nissan");
    await page.getByLabel("Model").fill("GT-R");
    await page.getByRole("spinbutton", { name: "Year" }).fill("2017");
    await page.getByLabel("Description").fill("Created by the garage E2E test");

    // Se guarda en el backend (POST /car) y vuelve a My Garage
    const [response] = await Promise.all([
      page.waitForResponse((res) => res.request().method() === "POST" && new URL(res.url()).pathname === "/car"),
      page.getByRole("button", { name: "Add to garage" }).click(),
    ]);
    expect(response.ok()).toBeTruthy();
    const vehicle = (await response.json()) as { id: string };
    created.push(String(vehicle.id));

    await expect(page).toHaveURL(/\/garage$/);
    await expect(page.getByText("Vehicle added")).toBeVisible();

    // Aparece en el garaje, con su tarjeta enlazada a su perfil
    await expect(page.getByRole("heading", { level: 1, name: "My Garage" })).toBeVisible();
    const card = page.getByRole("link", { name, exact: true });
    await expect(card).toBeVisible();
    await expect(card).toHaveAttribute("href", `/vehicles/${vehicle.id}`);

    // Desde su tarjeta se abre su perfil con los datos que se escribieron
    await card.click();
    await expect(page).toHaveURL(new RegExp(`/vehicles/${vehicle.id}$`));
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
    // Next deja la página anterior montada pero oculta: solo cuenta lo que se ve
    await expect(page.getByText(/Nissan.*GT-R/).filter({ visible: true }).first()).toBeVisible();
    await expect(page.getByText("Created by the garage E2E test").filter({ visible: true }).first()).toBeVisible();
  });

  test("sin los campos obligatorios no se guarda y muestra el error de cada campo", async ({ page }) => {
    await page.goto("/garage/new");
    await page.getByRole("button", { name: "Add to garage" }).click();

    await expect(page.getByText("The vehicle name is required")).toBeVisible();
    await expect(page.getByText("The brand is required")).toBeVisible();
    await expect(page.getByText("The model is required")).toBeVisible();
    await expect(page).toHaveURL(/\/garage\/new$/);
  });

  test("edita su vehículo y el perfil muestra los datos nuevos", async ({ page, request }) => {
    const client = api(request, await sessionToken(page));
    const oldName = unique("E2E Edit");
    const vehicle = await client.createVehicle(oldName);
    created.push(String(vehicle.id));
    const newName = unique("E2E Renamed");

    await page.goto(`/vehicles/${vehicle.id}`);
    // Si el clic llega antes de que la página termine de cargar, se repite
    await expect(async () => {
      await page.getByRole("button", { name: "Edit vehicle" }).click();
      await expect(page).toHaveURL(new RegExp(`/vehicles/${vehicle.id}/edit$`), { timeout: 3_000 });
    }).toPass({ timeout: 20_000 });

    // El formulario se llena con los datos del vehículo cuando llegan: se espera a que estén
    const nameInput = page.getByLabel("Vehicle name");
    await expect(nameInput).toHaveValue(oldName);
    await nameInput.fill(newName);
    await page.getByLabel("Description").fill("Edited by the E2E test");
    await page.getByRole("button", { name: "Save changes" }).click();

    // Vuelve al perfil con el nombre y la descripción nuevos
    await expect(page.getByText("Changes saved")).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`/vehicles/${vehicle.id}$`), { timeout: 15_000 });
    // El perfil vuelve a pedir el vehículo al regresar; con muchas pruebas a la vez puede tardar
    await expect(page.getByRole("heading", { level: 1, name: newName })).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText("Edited by the E2E test").filter({ visible: true }).first()).toBeVisible();
  });
});
