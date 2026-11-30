import { expect, test } from "@playwright/test";
import { api, sessionToken, unique } from "./api.helpers";

// Daniels · test/e2e-garage. Build de un vehículo propio: agregar una mejora planeada,
// marcarla como instalada y borrarla. Cada prueba usa un vehículo nuevo que se borra al final

test.describe("Build del vehículo", () => {
  let vehicleId: string;
  let client: ReturnType<typeof api>;

  test.beforeEach(async ({ page, request }) => {
    // La página carga el modelo 3D: con muchas pruebas a la vez en el servidor de desarrollo tarda más
    test.slow();
    client = api(request, await sessionToken(page));
    vehicleId = String((await client.createVehicle(unique("E2E Build"))).id);
  });

  test.afterEach(async () => {
    await client.deleteVehicle(vehicleId);
  });

  test("agrega una mejora planeada, la marca como instalada y la borra", async ({ page }) => {
    const modName = unique("E2E cat-back");

    await page.goto(`/vehicles/${vehicleId}/build`);
    await expect(page.getByRole("heading", { level: 2, name: "Build" })).toBeVisible();

    // Agregar: pieza, nombre, precio y estado Planned
    await page.getByRole("button", { name: "Add modification" }).first().click();
    const drawer = page.getByRole("dialog");
    await expect(drawer.getByRole("heading", { name: "Add modification" })).toBeVisible();
    await drawer.getByRole("button", { name: "Exhaust" }).click();
    await drawer.getByLabel("Name").fill(modName);
    await drawer.getByLabel("Brand").fill("Invidia");
    await drawer.getByRole("spinbutton", { name: "Price" }).fill("1200");
    await drawer.getByRole("button", { name: "planned", exact: true }).click();
    await drawer.getByRole("button", { name: "Save modification" }).click();

    // Los pasos que esperan al backend tienen más tiempo: con muchas pruebas a la vez tarda
    const server = { timeout: 15_000 };
    await expect(page.getByText("Modification added")).toBeVisible(server);
    await page.getByRole("tab", { name: /Planned/ }).click();
    await expect(page.getByText(modName).filter({ visible: true }).first()).toBeVisible();

    // Marcar como instalada: pasa a la pestaña Installed
    // El aviso queda en la esquina, encima del menú de la tarjeta: se espera a que se vaya
    await expect(page.getByText("Modification added")).toBeHidden(server);

    // Justo después de agregarla el build se recarga y puede cerrar el menú: si pasa, se vuelve a abrir
    await expect(async () => {
      await page.getByRole("button", { name: `Options for ${modName}` }).click();
      await page.getByRole("menuitem", { name: "Mark as installed" }).click({ timeout: 2_000 });
      await expect(page.getByText("Marked as installed")).toBeVisible({ timeout: 5_000 });
    }).toPass({ timeout: 30_000 });
    await expect(page.getByRole("tab", { name: /Installed\s*1/ })).toBeVisible(server);
    await expect(page.getByText("Marked as installed")).toBeHidden(server);
    await page.getByRole("tab", { name: /Installed/ }).click();
    await expect(page.getByText(modName).filter({ visible: true }).first()).toBeVisible();

    // Borrar con confirmación: desaparece del build
    await page.getByRole("button", { name: `Options for ${modName}` }).click();
    await page.getByRole("menuitem", { name: "Delete" }).click();
    const confirm = page.getByRole("alertdialog");
    await expect(confirm.getByRole("heading", { name: `Delete ${modName}?` })).toBeVisible();
    await confirm.getByRole("button", { name: "Delete" }).click();
    await expect(page.getByRole("button", { name: `Options for ${modName}` })).toHaveCount(0, server);
  });

  test("la mejora sin pieza ni nombre no se guarda y muestra los errores", async ({ page }) => {
    await page.goto(`/vehicles/${vehicleId}/build`);
    await page.getByRole("button", { name: "Add modification" }).first().click();
    const drawer = page.getByRole("dialog");
    await drawer.getByRole("button", { name: "Save modification" }).click();

    // El panel sigue abierto y no se creó nada
    await expect(drawer).toBeVisible();
    await expect(drawer.getByText(/required|choose|select/i).first()).toBeVisible();
  });
});
