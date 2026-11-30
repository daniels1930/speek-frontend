import {
  expect,
  test,
  type APIRequestContext,
  type Page,
} from "@playwright/test";
import {
  API_URL,
  NORMAL_USER,
  STORAGE_STATE,
  logIn,
  readSession,
} from "./auth.helpers";

// Sofía · test/e2e-shop. Needs the local backend running on port 3000 with the seed loaded.

/**
 * Ensures we have an active authenticated session (reusing STORAGE_STATE when present,
 * or logging in as `santi_dream` if the file was not generated yet) and returns the JWT token.
 */
async function ensureSessionToken(page: Page): Promise<string> {
  await page.goto("/shop");
  let session = await readSession(page);
  let token = session?.state?.token ?? null;

  if (!token) {
    await logIn(page, NORMAL_USER.login, NORMAL_USER.password);
    session = await readSession(page);
    token = session?.state?.token ?? null;
  }

  if (!token) {
    throw new Error(
      "Could not obtain a valid session token for the shop E2E test.",
    );
  }

  return token;
}

/**
 * Reads the authenticated user's cart items directly from `GET /cart/me`.
 */
async function fetchBackendCartItems(
  request: APIRequestContext,
  token: string,
): Promise<Array<{ id: string | number }>> {
  const headers = { Authorization: `Bearer ${token}` };
  const cartRes = await request.get(`${API_URL}/cart/me`, { headers });
  expect(cartRes.ok()).toBeTruthy();

  const body = (await cartRes.json()) as
    | { items?: Array<{ id: string | number }> }
    | Array<{ id: string | number }>;

  return Array.isArray(body) ? body : (body.items ?? []);
}

/**
 * Empties the authenticated user's cart on the backend (`GET /cart/me` -> `DELETE /cart/:id`)
 * and clears the persisted `speek_cart` localStorage key so the test always starts from an empty cart.
 */
async function clearUserCart(
  page: Page,
  request: APIRequestContext,
  token: string,
): Promise<void> {
  const headers = { Authorization: `Bearer ${token}` };
  const items = await fetchBackendCartItems(request, token);

  for (const item of items) {
    const deleteRes = await request.delete(`${API_URL}/cart/${item.id}`, {
      headers,
    });
    expect(deleteRes.ok()).toBeTruthy();
  }

  await page.evaluate(() => {
    window.localStorage.removeItem("speek_cart");
  });
}

/**
 * Loads all orders in `/orders` by clicking "Load more orders" while visible,
 * and returns the exact count of `data-testid="order-card"` elements.
 */
async function countAllOrderCardsOnPage(page: Page): Promise<number> {
  await page.goto("/orders");
  await expect(
    page.getByRole("heading", { level: 1, name: "MY ORDERS" }),
  ).toBeVisible();

  const emptyHeading = page.getByRole("heading", { name: "No orders yet" });
  const firstCard = page.getByTestId("order-card").first();

  await expect(emptyHeading.or(firstCard)).toBeVisible();

  if (await emptyHeading.isVisible()) {
    return 0;
  }

  const loadMoreBtn = page.getByRole("button", { name: "Load more orders" });
  while (await loadMoreBtn.isVisible()) {
    const currentCount = await page.getByTestId("order-card").count();
    await loadMoreBtn.click();
    await expect(async () => {
      const nextCount = await page.getByTestId("order-card").count();
      expect(nextCount).toBeGreaterThan(currentCount);
    }).toPass();
  }

  return page.getByTestId("order-card").count();
}

test.describe("Tienda, carrito y pedidos (con sesión)", () => {
  test.use({
    storageState: async ({}, applyStorageState) => {
      const fs = await import("node:fs");
      if (fs.existsSync(STORAGE_STATE)) {
        await applyStorageState(STORAGE_STATE);
      } else {
        await applyStorageState({ cookies: [], origins: [] });
      }
    },
  });

  test("compra de punta a punta: verifica producto, total, estado pending, vaciado de carrito e incremento de pedidos", async ({
    page,
    request,
  }) => {
    const token = await ensureSessionToken(page);
    await clearUserCart(page, request, token);

    // 1. Contar las tarjetas en /orders antes de la compra
    const ordersBefore = await countAllOrderCardsOnPage(page);

    // 2. Abrir /shop y agregar un producto al carrito
    await page.goto("/shop");
    await expect(
      page.getByRole("heading", { level: 1, name: "SHOP" }),
    ).toBeVisible();

    const firstAddButton = page
      .getByRole("button", { name: /^Add to cart$/i })
      .first();
    await expect(firstAddButton).toBeVisible();

    const [addCartResponse] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.request().method() === "POST" &&
          new URL(res.url()).pathname === "/cart",
      ),
      firstAddButton.click(),
    ]);
    expect(addCartResponse.ok()).toBeTruthy();

    // 3. Ir a /cart, guardar el nombre del producto agregado y el total que muestra el resumen
    await page.goto("/cart");
    await expect(
      page.getByRole("heading", { level: 1, name: "MY CART" }),
    ).toBeVisible();

    const cartItemsSection = page.getByRole("region", { name: "Cart items" });
    await expect(cartItemsSection).toBeVisible();

    const addedProductLink = cartItemsSection.getByRole("link").nth(1);
    const addedProductName = (await addedProductLink.innerText()).trim();
    expect(addedProductName.length).toBeGreaterThan(0);

    const payButton = page.getByRole("button", { name: "PAY FOR THE CART" });
    await expect(payButton).toBeVisible();
    await payButton.click();

    const dialog = page.getByRole("dialog", { name: "Order summary" });
    await expect(dialog).toBeVisible();

    const confirmButton = dialog.getByRole("button", {
      name: /Confirm purchase/i,
    });
    await expect(confirmButton).toBeEnabled();

    const cartTotalText = (
      await dialog
        .locator("div")
        .filter({ hasText: /^Total\s*\$/ })
        .locator("span")
        .last()
        .innerText()
    ).trim();
    expect(cartTotalText).toMatch(/^\$[\d,]+$/);

    // 4. Confirmar compra y verificar detalle en /orders/[id]
    await confirmButton.click();
    await expect(page).toHaveURL(/\/orders\/[^/]+$/);

    // El estado debe ser exactamente "pending" (case-insensitive por estilo uppercase, texto exacto "Pending")
    const orderStatus = page.getByTestId("order-status");
    await expect(orderStatus).toBeVisible();
    expect((await orderStatus.innerText()).trim().toLowerCase()).toBe(
      "pending",
    );

    // El total del pedido debe coincidir exactamente con el total que mostró /cart
    const orderTotal = page.getByTestId("order-total");
    await expect(orderTotal).toBeVisible();
    await expect(orderTotal).toHaveText(cartTotalText);

    // El detalle del pedido debe mostrar el mismo producto que se agregó al carrito
    const purchasedItemsSection = page.getByRole("region", {
      name: "Purchased items",
    });
    await expect(
      purchasedItemsSection.getByRole("link", {
        name: addedProductName,
        exact: true,
      }),
    ).toBeVisible();

    // 5. Comprobar que el carrito quedó vacío tras la compra (EmptyState en /cart y GET /cart/me vacío)
    const remainingBackendItems = await fetchBackendCartItems(request, token);
    expect(remainingBackendItems).toHaveLength(0);

    await page.goto("/cart");
    await expect(
      page.getByRole("heading", { name: "Your cart is empty" }),
    ).toBeVisible();

    // 6. En /orders, contar las tarjetas después: debe haber exactamente una más que antes
    const ordersAfter = await countAllOrderCardsOnPage(page);
    expect(ordersAfter).toBe(ordersBefore + 1);
  });

  test("visitar /orders/999999 muestra 'Order not found'", async ({ page }) => {
    await ensureSessionToken(page);

    await page.goto("/orders/999999");
    await expect(
      page.getByRole("heading", { name: "Order not found" }),
    ).toBeVisible();
  });

  test("con santi_dream, visitar el pedido de otro usuario (/orders/1 de juanes_z) muestra 'Order not found' y no filtra datos", async ({
    page,
  }) => {
    await ensureSessionToken(page);

    await page.goto("/orders/1");
    await expect(
      page.getByRole("heading", { name: "Order not found" }),
    ).toBeVisible();
    await expect(page.getByTestId("order-total")).toHaveCount(0);
    await expect(page.getByTestId("order-status")).toHaveCount(0);
    await expect(
      page.getByRole("region", { name: "Purchased items" }),
    ).toHaveCount(0);
  });

  test("con el carrito vacío, visitar /checkout redirige a /cart", async ({
    page,
    request,
  }) => {
    const token = await ensureSessionToken(page);
    await clearUserCart(page, request, token);

    await page.goto("/checkout");
    await expect(page).toHaveURL(/\/cart$/);
    await expect(
      page.getByRole("heading", { name: "Your cart is empty" }),
    ).toBeVisible();
  });
});

test.describe("Navegación protegida de la tienda", () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test("sin sesión, visitar /cart y /orders redirige a /login", async ({
    page,
  }) => {
    await page.goto("/cart");
    await expect(page).toHaveURL(/\/login/);

    await page.goto("/orders");
    await expect(page).toHaveURL(/\/login/);
  });
});
