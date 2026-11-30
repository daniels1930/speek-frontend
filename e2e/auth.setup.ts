import { test as setup } from "@playwright/test";
import { NORMAL_USER, STORAGE_STATE, logIn } from "./auth.helpers";

// Inicia sesión UNA sola vez y guarda la sesión (localStorage "speek_session") en STORAGE_STATE.
// Las pruebas de e2e/signed-in/ la reutilizan y arrancan ya logueadas
setup("iniciar sesión y guardar la sesión", async ({ page }) => {
  await logIn(page, NORMAL_USER.login, NORMAL_USER.password);
  await page.context().storageState({ path: STORAGE_STATE });
});
