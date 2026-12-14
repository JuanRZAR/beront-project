import { test, expect, type Page } from "@playwright/test";
import { dismissPrizePromo } from "./promo";

test.beforeEach(async ({ page }) => {
  await dismissPrizePromo(page);
});

async function signIn(page: Page, target: string) {
  await page.goto(target);
  await expect(page).toHaveURL(/\/es\/admin\/login/);
  await page
    .locator('[name="username"]')
    .fill(process.env.BERONT_E2E_USERNAME ?? "");
  await page
    .locator('[name="password"]')
    .fill(process.env.BERONT_E2E_PASSWORD ?? "");
  await page.getByRole("button", { name: "Ingresar", exact: true }).click();
  await expect(page).toHaveURL(/\/es\/admin\/(?!login)/);
  await page.goto(target);
}

async function generate(page: Page, note: string, previous = "") {
  const expires = new Date(Date.now() + 5 * 86400000)
    .toISOString()
    .slice(0, 10);
  await page.locator('[name="note"]').fill(note);
  await page.locator("[data-expires]").fill(expires);
  await page
    .getByRole("button", { name: "Generar código", exact: true })
    .click();
  const value = page.locator("[data-new-code-value]");
  await expect(value).toHaveText(/^RUL-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/);
  if (previous) await expect(value).not.toHaveText(previous);
  return (await value.textContent())!.trim();
}

test("ruleta: el panel genera códigos, el cliente gira una vez y el panel lo marca reclamado", async ({
  page,
  context,
}) => {
  test.setTimeout(120000);
  await signIn(page, "/es/admin/prize-wheel");
  const first = await generate(page, "Pedido E2E-1");
  const second = await generate(page, "Pedido E2E-2", first);
  await expect(page.locator(`[data-code="${first}"]`)).toBeVisible();
  await expect(page.locator(`[data-code="${second}"]`)).toBeVisible();

  await page.getByRole("tab", { name: "Probabilidades", exact: true }).click();
  const arabic = page.locator("#pw-odds-arabic");
  await expect(arabic).toBeVisible();
  await arabic.fill("79,5");
  await expect(page.locator("[data-wheel-legend]")).not.toContainText("NaN");
  await page.locator("#pw-odds-designer").fill("17,5");
  await page.locator("#pw-odds-niche").fill("3");
  await page
    .locator("[data-odds-form] button[type=submit]")
    .dblclick({ delay: 10 });
  await expect(page.locator("[data-odds-status]")).toHaveText(
    /Probabilidades guardadas/,
  );
  await expect(page.locator("[data-odds-error]")).toBeHidden();

  const store = await context.newPage();
  await store.goto("/es/prize-wheel");
  await store
    .getByRole("button", { name: "Accesibilidad", exact: true })
    .click();
  await store.getByLabel("Reducir animaciones").check();
  await store.keyboard.press("Escape");
  await expect(store.locator("[data-reel-drift]")).toBeHidden();
  const code = store.locator("#prize-code");
  await code.fill(first.toLowerCase().replaceAll("-", " "));
  await store.keyboard.press("Enter");
  await store
    .getByRole("button", { name: "Girar la ruleta", exact: true })
    .click();
  const reveal = store.getByRole("dialog", { name: /Ganaste/ });
  await expect(reveal).toBeVisible();
  await expect(reveal).not.toContainText(/\bml\b/);
  await expect(reveal).not.toContainText("%");
  await store.keyboard.press("Escape");
  await expect(store.locator("[data-result-title]")).toBeFocused();

  await store.goto("/es/prize-wheel");
  await code.fill(first);
  await store.keyboard.press("Enter");
  await expect(store.locator('[data-step="result"]')).toBeVisible();
  await expect(
    store.getByRole("button", { name: "Girar la ruleta", exact: true }),
  ).toBeHidden();

  await store.goto("/es/prize-wheel");
  await code.fill("RUL-2222-2222");
  await store.keyboard.press("Enter");
  await expect(store.locator("#prize-code-error")).toHaveText(
    /No encontramos ese código/,
  );

  // Girar el dispositivo durante la animación no desplaza el premio fuera de la marca.
  // La preferencia del dispositivo no apaga el giro; solo lo hace el panel de accesibilidad.
  await store.emulateMedia({ reducedMotion: "reduce" });
  await store.setViewportSize({ width: 1280, height: 900 });
  await store.goto("/es/prize-wheel");
  await store
    .getByRole("button", { name: "Accesibilidad", exact: true })
    .click();
  await store.getByRole("button", { name: "Restablecer", exact: true }).click();
  await store.keyboard.press("Escape");
  await expect(store.locator("[data-reel-drift]")).toBeVisible();
  await code.fill(second);
  await store.keyboard.press("Enter");
  // El botón late mientras espera, así que se activa con el teclado.
  await store
    .getByRole("button", { name: "Girar la ruleta", exact: true })
    .press("Enter");
  await expect(store.locator("[data-spinning]")).toBeFocused();
  await store.waitForTimeout(1500);
  await store.setViewportSize({ width: 700, height: 1000 });
  await expect(reveal).toBeVisible({ timeout: 15000 });
  await store.keyboard.press("Escape");
  const offset = await store.evaluate(() => {
    const window = document.querySelector(".reel-window")!;
    const winner = document.querySelector(".reel-track .is-winner")!;
    const frame = window.getBoundingClientRect();
    const card = winner.getBoundingClientRect();
    return {
      distance: Math.abs(
        card.left + card.width / 2 - (frame.left + frame.width / 2),
      ),
      width: card.width,
    };
  });
  expect(offset.distance).toBeLessThanOrEqual(offset.width * 0.31);
  await store.close();

  await page.getByRole("tab", { name: "Códigos", exact: true }).click();
  await page.locator(`[data-code="${first}"]`).click();
  await page
    .getByRole("button", { name: "Marcar como reclamado", exact: true })
    .click();
  await page.locator("[data-claim-confirm]").click();
  await expect(page.locator("[data-detail-body]")).toContainText("Reclamado");
});
