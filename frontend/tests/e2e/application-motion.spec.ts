import { test, expect } from "@playwright/test";
import { dismissPrizePromo } from "./promo";

test.beforeEach(async ({ page }) => {
  await dismissPrizePromo(page);
});

test.setTimeout(60000);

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
  const suffix = browserName + "-" + Date.now();
  const name = "Frasco completo " + suffix;
  const created = await page.request.post("/api/v1/admin/products", {
    headers,
    data: {
      brand_id: facets.brands[0].id,
      name,
      slug: "frasco-completo-" + suffix,
      audience: "unisex",
    },
  });
  expect(created.status()).toBe(201);
  const product = (await created.json()).data;
  const variant = await page.request.post(
    `/api/v1/admin/products/${product.id}/variants`,
    {
      headers,
      data: { kind: "full_bottle", volume_ml: "100", price: "120.00" },
    },
  );
  expect(variant.status()).toBe(201);
  const bottleId = (await variant.json()).data.id;
  const balances = (
    await (
      await page.request.get(
        "/api/v1/admin/inventory?kind=full_bottle&q=" +
          encodeURIComponent(name),
      )
    ).json()
  ).data;
  const stocked = await page.request.post(
    "/api/v1/admin/inventory/adjustments",
    {
      headers,
      data: {
        kind: "full_bottle",
        target_id: bottleId,
        delta: "1",
        version: balances.find(
          (item: { target_id: string }) => item.target_id === bottleId,
        ).version,
        reason: "Unidad de prueba para mostrar el perfume completo",
        operation_id: crypto.randomUUID(),
      },
    },
  );
  expect(stocked.status()).toBe(201);
  const published = await page.request.patch(
    `/api/v1/admin/products/${product.id}`,
    { headers, data: { version: product.version, published: true } },
  );
  expect(published.status()).toBe(200);
  await page.close();
});

for (const width of [320, 360, 390, 768, 1024, 1440, 1920]) {
  test(`solo accesibilidad reduce las animaciones del sitio a ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/es/");
    const root = page.locator("html");
    const toggle = page.locator("[data-home-toggle]");
    const carousel = page.locator("[data-home-carousel]");
    const panel = page.locator("#a11y-panel");
    const motion = panel.locator("[data-motion]");
    await expect(toggle).toBeEnabled();
    await expect(carousel).toHaveAttribute("data-playing", "");
    await expect(page.locator(".home-progress i")).toHaveCSS(
      "animation-name",
      "home-progress",
    );
    await expect(page.locator(".home-slide").first()).not.toHaveCSS(
      "transition-duration",
      "0s",
    );
    for (const reducedMotion of ["no-preference", "reduce"] as const) {
      await page.emulateMedia({ reducedMotion });
      await expect(toggle).toBeEnabled();
      await expect(carousel).toHaveAttribute("data-playing", "");
    }
    await page
      .getByRole("button", { name: "Accesibilidad", exact: true })
      .click();
    await expect(motion).not.toBeChecked();
    await motion.check();
    await expect(root).toHaveAttribute("data-motion", "reduce");
    await expect(toggle).toBeDisabled();
    await expect(page.locator(".home-progress i")).toHaveCSS(
      "animation-name",
      "none",
    );
    await expect(page.locator(".home-slide").first()).toHaveCSS(
      "transition-duration",
      "0s",
    );
    await motion.uncheck();
    await expect(toggle).toBeEnabled();
    await expect(carousel).toHaveAttribute("data-playing", "");
    await motion.check();
    await page.reload();
    await expect(root).toHaveAttribute("data-motion", "reduce");
    await expect(toggle).toBeDisabled();

    await page.goto("/es/catalog/decants");
    const wave = page.locator(".vial .wave-front").first();
    await expect(wave).toHaveCSS("animation-name", "none");
    await page
      .getByRole("button", { name: "Accesibilidad", exact: true })
      .click();
    await expect(motion).toBeChecked();
    await motion.uncheck();
    await expect(root).toHaveAttribute("data-motion", "full");
    await expect(wave).toHaveCSS("animation-name", "wave");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);

    await page.goto("/es/catalog/full-bottles");
    const bottle = page.locator(".cyl-item").first();
    await expect(root).toHaveAttribute("data-motion", "full");
    await expect(bottle).not.toHaveCSS("transition-duration", "0s");
    await page
      .getByRole("button", { name: "Accesibilidad", exact: true })
      .click();
    await expect(motion).not.toBeChecked();
    await motion.check();
    await expect(bottle).toHaveCSS("transition-duration", "0s");
    await panel
      .getByRole("button", { name: "Restablecer", exact: true })
      .click();
    await expect(motion).not.toBeChecked();
    await expect(root).not.toHaveAttribute("data-motion", /.+/);
    await expect(bottle).not.toHaveCSS("transition-duration", "0s");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);

    await page.mouse.move(0, 0);
    await page.goto("/en/");
    await expect(toggle).toBeEnabled();
    await expect(carousel).toHaveAttribute("data-playing", "");
    await expect(page.locator(".home-progress i")).toHaveCSS(
      "animation-name",
      "home-progress",
    );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  });
}
