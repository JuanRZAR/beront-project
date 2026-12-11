import { test, expect, type Page } from "@playwright/test";
import { dismissPrizePromo } from "./promo";

test.beforeEach(async ({ page }) => {
  await dismissPrizePromo(page);
});

const storage = process.env.BERONT_E2E_STORAGE_STATE;
if (storage) test.use({ storageState: JSON.parse(storage) });

interface SheetRow {
  id: string;
  name: string;
  slug: string;
  version: number;
  published: boolean;
  archived: boolean;
  sold_out: boolean;
  decant_stock: { amount: string; version: number } | null;
  variants: { kind: string }[];
}

test.beforeEach(async ({ page, baseURL }) => {
  if (storage) return;
  const csrf = (await (await page.request.get("/api/v1/auth/csrf")).json()).data
    .csrf_token;
  const login = await page.request.post("/api/v1/auth/login", {
    headers: { Origin: baseURL!, "X-CSRFToken": csrf },
    data: {
      username: process.env.BERONT_E2E_USERNAME,
      password: process.env.BERONT_E2E_PASSWORD,
    },
  });
  expect(login.status()).toBe(200);
});

async function openProduct(page: Page, locale = "es") {
  await page.goto(`/${locale}/admin/inventory`);
  const boot = JSON.parse((await page.locator("#inv-data").textContent())!);
  const sheet: SheetRow = boot.sheets.find(
    (row: SheetRow) =>
      !row.archived &&
      row.variants.some((variant) => variant.kind === "decant"),
  );
  expect(sheet).toBeTruthy();
  await page.locator("#f-q").fill(sheet.name);
  const row = page.locator(`.inv-row[data-id="${sheet.id}"]`);
  await expect(row).toBeVisible();
  await row.click();
  await expect(page.locator("#edtab-info")).toHaveAttribute(
    "aria-selected",
    "true",
  );
  return sheet;
}

async function currentSheet(page: Page, id: string): Promise<SheetRow> {
  const rows = (
    await (await page.request.get("/api/v1/admin/inventory/products")).json()
  ).data as SheetRow[];
  return rows.find((row) => row.id === id)!;
}

async function saveSheet(page: Page, id: string) {
  const [response] = await Promise.all([
    page.waitForResponse(
      (response) =>
        response.request().method() === "PUT" &&
        response.url().endsWith(`/api/v1/admin/inventory/products/${id}`),
    ),
    page.locator("[data-save]").click(),
  ]);
  return response;
}

function blockWrites(page: Page, onWrite: () => void = () => undefined) {
  return page.route("**/api/v1/**", (route) => {
    if (["GET", "HEAD"].includes(route.request().method()))
      return route.continue();
    onWrite();
    return route.abort();
  });
}

test("Datos cambia el nombre y lo guarda con Guardar cambios junto con las existencias", async ({
  page,
}) => {
  const sheet = await openProduct(page);
  await expect(page.locator("[data-edit-name]")).toHaveCount(0);
  await expect(page.locator("#info-name")).toHaveValue(sheet.name);
  const amount = Number(sheet.decant_stock!.amount);
  const puts: Record<string, unknown>[] = [];
  page.on("request", (request) => {
    if (
      request.method() === "PUT" &&
      request.url().endsWith(`/api/v1/admin/inventory/products/${sheet.id}`)
    )
      puts.push(request.postDataJSON());
  });

  await page.locator("#edtab-stock").click();
  await page.locator("#ed-ml").fill(String(amount + 1));
  await page.locator('[data-reason="reasonRestock"]').click();
  await page.locator("#edtab-info").click();
  const name = "Nombre <b>A</b> de prueba";
  await page.locator("#info-name").fill(name);
  await expect(page.locator("#ed-name")).toHaveText(name);
  await expect(page.locator("#ed-name b")).toHaveCount(0);
  await expect(page.locator('[data-dot="info"]')).toBeVisible();
  await expect(page.locator('[data-dot="stock"]')).toBeVisible();
  expect((await saveSheet(page, sheet.id)).status()).toBe(200);
  await expect(page.locator("#toast")).toHaveText("Guardado · 2 cambios");
  expect(puts).toHaveLength(1);
  const body = puts[0] as {
    details: Record<string, unknown>;
    stock: { decant: { amount: string } };
    house: unknown;
  };
  expect(body.details).toMatchObject({
    name,
    slug: sheet.slug,
    published: sheet.published,
    archived: false,
  });
  expect(body.house).toBeNull();
  expect(Number(body.stock.decant.amount)).toBe(amount + 1);
  await expect(page.locator("#info-name")).toHaveValue(name);
  await expect(page.locator('[data-dot="info"]')).toBeHidden();
  await page.locator("#f-q").fill("");
  await expect(
    page.locator(`.inv-row[data-id="${sheet.id}"] .inv-row-text strong`),
  ).toHaveText(name);
  const saved = await currentSheet(page, sheet.id);
  expect(saved.name).toBe(name);
  expect(saved.version).toBe(sheet.version + 1);
  expect(Number(saved.decant_stock!.amount)).toBe(amount + 1);
  if (sheet.published) {
    const detail = await (
      await page.request.get(`/api/v1/catalog/products/${sheet.slug}`)
    ).json();
    expect(detail.data.name).toBe(name);
  }
  await page.locator("#tab-moves").click();
  await expect(
    page.locator('#moves [data-col="perfume"]').first(),
  ).toContainText(name);
  await page.locator("#tab-perfumes").click();

  await page.locator("#info-name").fill(sheet.name);
  await page.locator("#edtab-stock").click();
  await page.locator("#ed-ml").fill(String(amount));
  await page.locator('[data-reason="reasonCount"]').click();
  expect((await saveSheet(page, sheet.id)).status()).toBe(200);
  await expect(page.locator("#toast")).toHaveText("Guardado · 2 cambios");
  const restored = await currentSheet(page, sheet.id);
  expect(restored.name).toBe(sheet.name);
  expect(Number(restored.decant_stock!.amount)).toBe(amount);
});

test("un nombre vacío se señala en Datos y Descartar recupera el nombre", async ({
  page,
}) => {
  const sheet = await openProduct(page);
  let writes = 0;
  await blockWrites(page, () => writes++);
  await page.locator("#info-name").fill("   ");
  await expect(page.locator("#ed-name")).toHaveText("Nuevo perfume");
  await page.locator("[data-save]").click();
  await expect(page.locator("#err-info-name")).toBeVisible();
  await expect(page.locator("#info-name")).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  await expect(page.locator("#info-name")).toBeFocused();
  await page.locator("[data-discard]").click();
  await expect(page.locator("#info-name")).toHaveValue(sheet.name);
  await expect(page.locator("#ed-name")).toHaveText(sheet.name);
  await expect(page.locator("[data-save]")).toBeDisabled();
  expect(writes).toBe(0);
});

test("visibilidad, agotado y archivo se envían al guardar y actualizan la lista", async ({
  page,
}) => {
  const sheet = await openProduct(page);
  const boot = JSON.parse((await page.locator("#inv-data").textContent())!);
  const base = boot.sheets.find((row: SheetRow) => row.id === sheet.id);
  const bodies: { details: Record<string, unknown> }[] = [];
  let version = base.version;
  await page.route("**/api/v1/**", (route) => {
    const request = route.request();
    if (["GET", "HEAD"].includes(request.method())) return route.continue();
    if (
      request.method() === "PUT" &&
      new URL(request.url()).pathname ===
        `/api/v1/admin/inventory/products/${sheet.id}`
    ) {
      const body = request.postDataJSON();
      bodies.push(body);
      version += 1;
      return route.fulfill({
        json: {
          data: {
            ...base,
            name: body.details.name,
            published: body.details.published && !body.details.archived,
            archived: body.details.archived,
            sold_out: body.details.sold_out,
            version,
          },
          meta: { replayed: false },
        },
      });
    }
    return route.abort();
  });

  if (sheet.published) {
    await page.locator('[data-lifecycle="hide"]').click();
    await expect(page.locator("[data-visibility-title]")).toBeFocused();
    await expect(page.locator(".inv-visibility-card .inv-tag")).toHaveText(
      "Oculto",
    );
    await page.locator("[data-product-sold]").check();
    expect((await saveSheet(page, sheet.id)).status()).toBe(200);
    await expect(page.locator("#toast")).toHaveText("Guardado · 1 cambio");
    expect(bodies.at(-1)!.details).toMatchObject({
      published: false,
      archived: false,
      sold_out: true,
    });
    await expect(page.locator("[data-publish]")).toBeVisible();
  }
  await page.locator('[data-lifecycle="archive"]').click();
  await expect(page.locator(".inv-visibility-card .inv-tag")).toHaveText(
    "Archivado",
  );
  expect((await saveSheet(page, sheet.id)).status()).toBe(200);
  expect(bodies.at(-1)!.details).toMatchObject({
    published: false,
    archived: true,
  });
  await expect(page.locator("#f-stock")).toHaveValue("archived");
  await expect(
    page.locator(`.inv-row[data-id="${sheet.id}"] .inv-status`),
  ).toHaveText("Archivado");
  await expect(page.locator("[data-publish]")).toHaveCount(0);
  await expect(page.locator('[data-lifecycle="restore"]')).toBeVisible();

  await page.locator('[data-lifecycle="restore"]').click();
  expect((await saveSheet(page, sheet.id)).status()).toBe(200);
  expect(bodies.at(-1)!.details).toMatchObject({
    published: false,
    archived: false,
  });
  await expect(page.locator("#f-stock")).toHaveValue("draft");
  await expect(page.locator(`.inv-row[data-id="${sheet.id}"]`)).toBeVisible();
  const real = await currentSheet(page, sheet.id);
  expect(real.archived).toBe(false);
  expect(real.published).toBe(sheet.published);
  expect(real.version).toBe(sheet.version);
});

test("un conflicto de versión recarga la ficha y avisa", async ({ page }) => {
  const sheet = await openProduct(page);
  await page.route("**/api/v1/**", (route) => {
    if (["GET", "HEAD"].includes(route.request().method()))
      return route.continue();
    return route.fulfill({
      status: 409,
      json: { error: { code: "VERSION_CONFLICT", message: "", details: [] } },
    });
  });
  await page.locator("#info-name").fill("Nombre propuesto de prueba");
  await page.locator("[data-save]").click();
  await expect(page.locator("[data-create-error]")).toBeVisible();
  await expect(page.locator("#info-name")).toHaveValue(sheet.name);
  await expect(page.locator("#ed-name")).toHaveText(sheet.name);
});

test("Datos y la accesibilidad se adaptan a dispositivos, idiomas y texto ampliado", async ({
  page,
}) => {
  for (const locale of ["es", "en"]) {
    await page.setViewportSize({ width: 1280, height: 1000 });
    await openProduct(page, locale);
    await blockWrites(page);
    const name = "Nombre largo de prueba para comprobar Datos "
      .repeat(3)
      .slice(0, 120);
    await page.locator("#info-name").fill(name);
    await expect(page.locator("#ed-name")).toHaveText(name);
    await expect(
      page.locator("#inv .inv-ed-controls .a11y-toggle"),
    ).toHaveCount(1);
    for (const text of ["normal", "xlarge"]) {
      await page.evaluate((size) => {
        document.documentElement.dataset.text = size;
      }, text);
      for (const width of [
        320, 360, 390, 600, 768, 840, 1024, 1180, 1366, 1600, 1920, 2560, 3840,
      ]) {
        await page.setViewportSize({ width, height: 1000 });
        await expect(page.locator("#info-name")).toBeVisible();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        );
        expect(overflow, `${locale}/${text}/${width}`).toBeLessThanOrEqual(1);
        for (const selector of [
          "#info-name",
          "#info-brandId",
          '[data-lifecycle="archive"]',
          "[data-product-sold]",
          "[data-save]",
          "#inv .inv-ed-controls .a11y-toggle",
        ]) {
          const target =
            selector === "[data-product-sold]"
              ? page.locator(".inv-visibility-card .inv-lifecycle-check")
              : page.locator(selector);
          await target.scrollIntoViewIfNeeded();
          const bounds = await target.boundingBox();
          const height = Math.round((bounds?.height ?? 0) * 100) / 100;
          const minimum = selector.includes("a11y-toggle") ? 36 : 44;
          expect(height, `${selector}/${width}`).toBeGreaterThanOrEqual(
            minimum,
          );
        }
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator("#inv .inv-ed-controls .a11y-toggle").click();
    await expect(page.locator("#a11y-panel")).toBeVisible();
    await page.keyboard.press("Escape");
    await page.evaluate(() => {
      document.documentElement.dataset.text = "";
    });
    await page.locator("[data-discard]").click();
    await page.locator("[data-close]").click();
    await expect(page.locator(".admin-account .a11y-toggle")).toHaveCount(1);
    await page.unroute("**/api/v1/**");
  }
});

test("abrir Editar casa no cuenta como cambio hasta modificarla", async ({
  page,
}) => {
  await openProduct(page);
  let writes = 0;
  await blockWrites(page, () => writes++);
  await page.locator("[data-edit-house]").click();
  await expect(page.locator("#house-name")).toBeFocused();
  await expect(page.locator("[data-save]")).toBeDisabled();
  await expect(page.locator('[data-dot="info"]')).toBeHidden();
  await page.locator("#house-name").fill("");
  await expect(page.locator("[data-save]")).toBeEnabled();
  await page.locator("[data-save]").click();
  await expect(page.locator("#err-house-name")).toBeVisible();
  await expect(page.locator("#house-name")).toBeFocused();
  await page.locator("[data-cancel-house]").click();
  await expect(page.locator("[data-edit-house]")).toBeFocused();
  await expect(page.locator("[data-save]")).toBeDisabled();
  expect(writes).toBe(0);
});

test("volver a pulsar el perfume abierto conserva los cambios sin guardar", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const sheet = await openProduct(page);
  await page.locator("#info-name").fill(sheet.name + " editado");
  await page.locator(`.inv-row[data-id="${sheet.id}"]`).click();
  await expect(page.locator("#info-name")).toHaveValue(sheet.name + " editado");
});

test("Ver movimientos en celular sale del editor sin bloquear la página", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openProduct(page);
  await page.locator("#edtab-stock").click();
  await page.locator("[data-see-moves]").click();
  await expect(page.locator("#panel-moves")).toBeVisible();
  await expect(page.locator("#tab-moves")).toBeFocused();
  expect(
    await page.evaluate(() => ({
      overflow: document.documentElement.style.overflow,
      inertTabs: !!document
        .querySelector<HTMLElement>(".inv-tabs")
        ?.closest("[inert]"),
    })),
  ).toEqual({ overflow: "", inertTabs: false });
  await page.locator('.inv-tabs [data-tab="perfumes"]').click();
  await expect(page.locator("#panel-perfumes")).toBeVisible();
});
