import { defineConfig, devices } from "@playwright/test";
import { STORAGE_STATE } from "./e2e/auth.helpers";

// Pruebas E2E. Se corren con: npm run test:e2e
// Playwright levanta el frontend solo (webServer); el backend debe estar corriendo en local
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  reporter: "html",
  use: {
    baseURL: "http://localhost:3001",
    trace: "on-first-retry",
  },
  projects: [
    // 1. Inicia sesión una vez y guarda la sesión (storageState)
    { name: "setup", testMatch: /auth\.setup\.ts/ },
    // 2. Pruebas sin sesión: registro, login, rutas protegidas
    {
      name: "chromium",
      testIgnore: /signed-in\//,
      use: { ...devices["Desktop Chrome"] },
    },
    // 3. Pruebas que empiezan ya logueadas (e2e/signed-in/): reutilizan la sesión del paso 1
    {
      name: "signed-in",
      testMatch: /signed-in\/.*\.spec\.ts/,
      dependencies: ["setup"],
      use: { ...devices["Desktop Chrome"], storageState: STORAGE_STATE },
    },
  ],
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3001",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
