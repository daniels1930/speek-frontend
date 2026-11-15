import { expect, test } from "@playwright/test";

// Prueba base: confirma que Playwright y el frontend arrancan.
// Cada una agrega sus pruebas en su rama test/e2e-* (auth, community, garage, shop)
test("sin sesión, una ruta protegida manda al login", async ({ page }) => {
  await page.goto("/garage");
  await expect(page).toHaveURL(/\/login/);
});

test("la página 404 se muestra en una ruta que no existe", async ({ page }) => {
  await page.goto("/this-page-does-not-exist");
  await expect(page.getByText(/404|not found/i).first()).toBeVisible();
});
