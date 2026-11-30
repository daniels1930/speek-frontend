import { expect, test } from "@playwright/test";
import { api, sessionToken, unique } from "./api.helpers";

// Daniels · test/e2e-garage. Preguntas de un vehículo de otra persona (Z Daily de juanes_z):
// preguntar con el modal, responder, responder a una respuesta y dar like.
// La pregunta que crea la prueba se borra al final

test.describe("Preguntas del vehículo", () => {
  let client: ReturnType<typeof api>;
  let car: { id: string; name: string };
  let title: string;

  test.beforeEach(async ({ page, request }) => {
    client = api(request, await sessionToken(page));
    car = await client.seedVehicle();
    title = unique("E2E which tires");
  });

  test.afterEach(async () => {
    for (const question of await client.questionsOf(car.id)) {
      if (question.titulo === title) await client.deleteQuestion(question.id);
    }
  });

  test("el modal valida los campos obligatorios", async ({ page }) => {
    await page.goto(`/vehicles/${car.id}/questions`);
    await page.getByRole("button", { name: "Ask a question" }).first().click();
    const modal = page.getByRole("dialog");
    await modal.getByRole("button", { name: "Post question" }).click();

    await expect(modal.getByText("Add a title for your question")).toBeVisible();
    await expect(modal.getByText("Write your question")).toBeVisible();
    await expect(modal).toBeVisible();
  });

  test("pregunta, responde, responde a una respuesta y da like", async ({ page }) => {
    await page.goto(`/vehicles/${car.id}/questions`);

    // Preguntar desde el modal
    await page.getByRole("button", { name: "Ask a question" }).first().click();
    const modal = page.getByRole("dialog");
    await modal.getByLabel("Title").fill(title);
    await modal.getByLabel("Your question").fill("Which tires are you running on track days?");
    await modal.getByRole("button", { name: "Post question" }).click();

    await expect(page.getByText("Question posted. The owner will get a notification.")).toBeVisible();
    const card = page.getByRole("article").filter({ hasText: title });
    await expect(card.getByRole("heading", { name: title })).toBeVisible();
    await expect(card.getByText("No answers yet")).toBeVisible();

    // Responder la pregunta
    await card.getByRole("textbox", { name: "Write an answer" }).fill("Following this one!");
    await card.getByRole("button", { name: "Reply", exact: true }).last().click();
    await expect(card.getByText("Following this one!")).toBeVisible();

    // Responder a esa respuesta: queda anidada debajo
    await card.getByRole("button", { name: "Reply", exact: true }).first().click();
    await expect(card.getByText("Replying to")).toBeVisible();
    await card.getByRole("textbox", { name: /Reply to @/ }).fill("Same question here");
    await card.getByRole("button", { name: "Reply", exact: true }).last().click();
    await expect(card.getByText("Same question here")).toBeVisible();
    await expect(card.getByRole("button", { name: /replies|Hide replies/ })).toBeVisible();

    // Like a la primera respuesta: el contador sube a 1 y se puede quitar
    const like = card.getByRole("button", { name: "Like answer" }).first();
    await like.click();
    const liked = card.getByRole("button", { name: "Remove like" }).first();
    await expect(liked).toHaveText("1");
    await liked.click();
    await expect(card.getByRole("button", { name: "Like answer" }).first()).toHaveText("0");

    // Al recargar, todo sigue ahí (lo guardó el backend)
    await page.reload();
    const saved = page.getByRole("article").filter({ hasText: title });
    await expect(saved.getByText("Following this one!")).toBeVisible();
    await expect(saved.getByText("Same question here")).toBeVisible();
  });

  test("las respuestas del dueño llevan la etiqueta OWNER", async ({ page }) => {
    // El seed trae la respuesta de juanes_z a "Coilover setup" en su Z Daily
    await page.goto(`/vehicles/${car.id}/questions`);
    const card = page.getByRole("article").filter({ hasText: "Coilover setup" });
    await expect(card.getByText("Owner", { exact: true }).first()).toBeVisible();
  });
});
