import { expect, type Page } from "@playwright/test";

// Seed users of the backend (db/scripts/inserts.sql). Every seed user has the same password
export const SEED_PASSWORD = "Password123!";
export const NORMAL_USER = { login: "santi_dream", password: SEED_PASSWORD };

// Sesión guardada por auth.setup.ts (en .gitignore) para las pruebas que ya empiezan logueadas
export const STORAGE_STATE = "playwright/.auth/user.json";

// Backend local (el mismo que usa el frontend en desarrollo)
export const API_URL = process.env.E2E_API_URL ?? "http://localhost:3000";

// Pages that mean "signed in": the feed, the home or the onboarding (new accounts start there)
export const SIGNED_IN_URL = /\/(feed|home|onboarding)(\?|$)/;

/** Logs in through the real form, like a person would */
export async function logIn(page: Page, login: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("Username or email").fill(login);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(SIGNED_IN_URL);
}

/** The session store saves the session in localStorage under "speek_session" */
export async function readSession(page: Page) {
  return page.evaluate(() => {
    const raw = window.localStorage.getItem("speek_session");
    return raw ? (JSON.parse(raw) as { state?: { token?: string | null; user?: { username?: string } | null } }) : null;
  });
}

/** Unique data so the test can run many times without "username already in use" */
export function newAccount() {
  const id = `${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
  return {
    name: "E2E Rider",
    username: `e2e_${id}`,
    email: `e2e_${id}@example.com`,
    password: SEED_PASSWORD,
  };
}
