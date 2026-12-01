import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route(
    (url) =>
      url.port === "3000" &&
      ["/car/popular-builds", "/car/featured", "/post", "/car/search"].includes(
        url.pathname,
      ),
    async (route) => {
      const { pathname } = new URL(route.request().url());
      const json =
        pathname === "/car/featured"
          ? { carros: [], motos: [] }
          : pathname === "/car/search"
            ? { vehicles: [], users: [], brands: [] }
            : [];
      await route.fulfill({ json });
    },
  );
});

test("guests can browse the shop catalog and product details", async ({
  page,
}) => {
  await page.goto("/shop");
  await expect(page).toHaveURL(/\/shop$/);
  await expect(page.getByRole("link", { name: "Log in" })).toBeVisible();

  await page.goto("/shop/1");
  await expect(page).toHaveURL(/\/shop\/1$/);
  await expect(page.getByRole("link", { name: "Log in" })).toBeVisible();
});

test("guests can browse discovery and search while seeing a login action", async ({
  page,
}) => {
  await page.goto("/discover");
  await expect(page.getByRole("heading", { name: "Discover" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Log in" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Notifications" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Cart" })).toHaveCount(0);

  await page.goto("/search?q=yamaha");
  await expect(page.getByRole("heading", { name: "Search" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Log in" })).toBeVisible();
  await expect(page).toHaveURL(/\/search\?q=yamaha$/);
});

test("guests remain blocked from the cart", async ({ page }) => {
  await page.goto("/cart");

  await expect(page).toHaveURL(/\/login$/);
});
