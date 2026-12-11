import { test, expect, type Page } from "@playwright/test";
import { dismissPrizePromo } from "./promo";

test.beforeEach(async ({ page }) => {
  await dismissPrizePromo(page);
});

test.setTimeout(90000);
let prefix = "";
const names: string[] = [];

test.beforeAll(async ({ browser, browserName }) => {
  const page = await browser.newPage();
  await page.goto("/es/admin/login");
  await page.locator("[name=username]").fill(process.env.BERONT_E2E_USERNAME!);
  await page.locator("[name=password]").fill(process.env.BERONT_E2E_PASSWORD!);
  await page.getByRole("button", { name: "Ingresar", exact: true }).click();
  await expect(page).toHaveURL(/\/es\/admin\/(?!login)/);
  const csrf = (await (await page.request.get("/api/v1/auth/csrf")).json()).data
    .csrf_token;
  const headers = { "X-CSRFToken": csrf };
  const facets = (
    await (await page.request.get("/api/v1/catalog/facets")).json()
  ).data;
  prefix = "Estudio " + browserName + " " + Date.now();
  for (const letter of ["A", "B", "C"]) {
    const name = `${prefix} ${letter}`;
    const created = await page.request.post("/api/v1/admin/products", {
      headers,
      data: {
        brand_id: facets.brands[0].id,
        name,
        slug: name.toLowerCase().replaceAll(" ", "-"),
        audience: "unisex",
      },
    });
    expect(created.status()).toBe(201);
    const product = (await created.json()).data;
    for (const volume_ml of ["5", "7.5"]) {
      const variant = await page.request.post(
        `/api/v1/admin/products/${product.id}/variants`,
        { headers, data: { kind: "decant", volume_ml, price: "9.00" } },
      );
      expect(variant.status()).toBe(201);
    }
    const published = await page.request.patch(
      `/api/v1/admin/products/${product.id}`,
      { headers, data: { version: product.version, published: true } },
    );
    expect(published.status()).toBe(200);
    names.push(name);
  }
  await page.close();
});

async function openCatalog(page: Page, width: number) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(`/es/catalog/decants?q=${encodeURIComponent(prefix)}`);
  await expect(page.locator(".studio-card")).toHaveCount(3);
}
const layout = (page: Page, index: number) =>
  page.evaluate((index) => {
    const card = document.querySelectorAll(".studio-card")[index]!;
    const scene = document.querySelector("#studio-scene")!;
    const slot = scene.closest(".studio-inline");
    return {
      inline: !!slot,
      slots: document.querySelectorAll(".studio-inline").length,
      afterCard: !!slot && slot.previousElementSibling === card.closest("li"),
      afterRow:
        !!slot &&
        slot.previousElementSibling === card.closest("li")!.nextElementSibling,
      gap:
        scene.getBoundingClientRect().top - card.getBoundingClientRect().bottom,
      cardTop: card.getBoundingClientRect().top,
      sceneVisible: scene.checkVisibility(),
      sceneLeft: scene.getBoundingClientRect().left,
      cardLeft: card.getBoundingClientRect().left,
      overflow: document.documentElement.scrollWidth > innerWidth,
    };
  }, index);

test("en celular el detalle se abre bajo la tarjeta y se cierra al abrir otra", async ({
  page,
  browserName,
}) => {
  await openCatalog(page, 390);
  const cards = page.locator(".studio-card");
  await cards.nth(1).click();
  await expect(page.locator("[data-scene-name]")).toHaveText(names[1]!);
  await expect(cards.nth(1)).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(".studio-inline")).toHaveAttribute(
    "data-settled",
    "",
  );
  await expect
    .poll(async () => (await layout(page, 1)).cardTop)
    .toBeLessThan(40);
  let state = await layout(page, 1);
  expect(state.inline && state.afterCard && state.slots === 1).toBe(true);
  expect(state.gap).toBeGreaterThanOrEqual(-1);
  expect(state.gap).toBeLessThan(40);
  expect(state.overflow).toBe(false);
  await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
  expect(
    await page.evaluate(
      () => !!document.activeElement?.closest("#studio-scene"),
    ),
  ).toBe(true);

  await cards.nth(2).click();
  await expect(page.locator("[data-scene-name]")).toHaveText(names[2]!);
  state = await layout(page, 2);
  expect(state.afterCard && state.slots === 1).toBe(true);
  await expect(cards.nth(1)).toHaveAttribute("aria-expanded", "false");
  await expect(cards.nth(2)).toHaveAttribute("aria-expanded", "true");

  await cards.nth(2).click();
  await expect(page.locator(".studio-inline")).toBeHidden();
  await expect(cards.nth(2)).toHaveAttribute("aria-pressed", "false");
  await expect(cards.nth(2)).toHaveAttribute("aria-expanded", "false");
});

test("en tablet el detalle ocupa la fila y en escritorio queda al costado", async ({
  page,
}) => {
  await openCatalog(page, 768);
  await page.locator(".studio-card").first().click();
  await expect(page.locator("[data-scene-name]")).toHaveText(names[0]!);
  let state = await layout(page, 0);
  expect(state.afterRow && state.overflow === false).toBe(true);

  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(page.locator(".studio-inline")).toHaveCount(0);
  state = await layout(page, 0);
  expect(state.sceneVisible && state.sceneLeft > state.cardLeft).toBe(true);
  await expect(page.locator(".studio-card").first()).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator(".studio-card").first()).not.toHaveAttribute(
    "aria-expanded",
    /.*/,
  );

  await page.setViewportSize({ width: 390, height: 900 });
  await expect.poll(async () => (await layout(page, 0)).afterCard).toBe(true);

  await openCatalog(page, 1280);
  await page.locator(".studio-card").nth(1).click();
  await expect(page.locator(".studio-inline")).toHaveCount(0);
  expect((await layout(page, 1)).sceneVisible).toBe(true);
});

test("los filtros reemplazan la lista sin perder el detalle", async ({
  page,
}) => {
  await openCatalog(page, 390);
  await page.locator(".studio-card").first().click();
  await expect(page.locator(".studio-inline")).toBeVisible();
  const search = page.locator("#studio-filters-search");
  await search.fill(names[2]!);
  await expect(page.locator(".studio-card")).toHaveCount(1);
  expect(await page.locator("#studio-scene").count()).toBe(1);
  await expect(page.locator("#studio-scene")).toBeHidden();
  await page.locator(".studio-card").first().click();
  await expect(page.locator("[data-scene-name]")).toHaveText(names[2]!);
  expect((await layout(page, 0)).afterCard).toBe(true);
  await search.fill(prefix);
  await expect(page.locator(".studio-card")).toHaveCount(3);
  await expect.poll(async () => (await layout(page, 2)).afterCard).toBe(true);
  await expect(page.locator("#studio-scene")).toBeVisible();
});
