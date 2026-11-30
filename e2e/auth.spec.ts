import { expect, test } from "@playwright/test";
import { NORMAL_USER, SIGNED_IN_URL, logIn, newAccount, readSession } from "./auth.helpers";

// Paula · test/e2e-auth. Needs the backend running in local with the seed loaded

test.describe("Registro e inicio de sesión", () => {
  test("una persona nueva se registra y queda con la sesión iniciada", async ({ page }) => {
    const account = newAccount();

    await page.goto("/register");
    await page.getByLabel("Full name").fill(account.name);
    await page.getByLabel("Username").fill(account.username);
    await page.getByLabel("Email").fill(account.email);
    await page.getByLabel("Password", { exact: true }).fill(account.password);
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: "Create account" }).click();

    // Leaves the register page for a signed-in page and the session is saved with the new user
    await expect(page).toHaveURL(SIGNED_IN_URL);
    const session = await readSession(page);
    expect(session?.state?.token).toBeTruthy();
    expect(session?.state?.user?.username).toBe(account.username);
  });

  test("el formulario de registro muestra los errores de cada campo", async ({ page }) => {
    await page.goto("/register");
    await page.getByRole("button", { name: "Create account" }).click();

    await expect(page.getByText("Name is required.")).toBeVisible();
    await expect(page.getByText("Username must be 3 to 30 characters.")).toBeVisible();
    await expect(page.getByText("Enter a valid email address.")).toBeVisible();
    await expect(page).toHaveURL(/\/register/);
  });

  test("un usuario existente inicia sesión y llega a la página de inicio", async ({ page }) => {
    await logIn(page, NORMAL_USER.login, NORMAL_USER.password);

    const session = await readSession(page);
    expect(session?.state?.user?.username).toBe(NORMAL_USER.login);
  });

  test("con una contraseña incorrecta se queda en el login y ve el error", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Username or email").fill(NORMAL_USER.login);
    await page.getByLabel("Password", { exact: true }).fill("wrong-password");
    await page.getByRole("button", { name: "Log in" }).click();

    // The backend answers 401 "Invalid credentials" and the form shows it under the password field
    await expect(page.getByText("Invalid credentials")).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });
});

test.describe("Navegación protegida por rol", () => {
  test("un usuario normal que entra a /admin/users recibe la página 403", async ({ page }) => {
    await logIn(page, NORMAL_USER.login, NORMAL_USER.password);

    await page.goto("/admin/users");

    // RoleGuard sends users without the admin role to /forbidden (403) and never shows the panel
    await expect(page).toHaveURL(/\/forbidden/);
    await expect(page.getByText(/403|access denied|sin permisos/i).first()).toBeVisible();
  });

  test("sin sesión, el panel de administración manda al login", async ({ page }) => {
    await page.goto("/admin/users");
    await expect(page).toHaveURL(/\/login/);
  });
});
