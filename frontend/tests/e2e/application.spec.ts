import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { test, expect, type Page } from "@playwright/test";
import { dismissPrizePromo } from "./promo";

test.beforeEach(async ({ page }) => {
  await dismissPrizePromo(page);
});

interface Versioned {
  id: string;
  version: number;
}
async function adminApi(page: Page) {
  const origin = new URL(page.url()).origin;
  const csrf = await page.request.get("/api/v1/auth/csrf");
  const headers = {
    "X-CSRFToken": (await csrf.json()).data.csrf_token,
    Origin: origin,
  };
  return {
    async call(method: string, path: string, data?: object) {
      const response = await page.request.fetch(path, {
        method,
        headers,
        data,
      });
      expect(response.ok(), method + " " + path).toBe(true);
      return (await response.json()).data;
    },
    async upload(path: string, fields: Record<string, string>) {
      const file = process.env.BERONT_E2E_IMAGE!;
      const response = await page.request.post(path, {
        headers,
        multipart: {
          ...fields,
          file: {
            name: basename(file),
            mimeType: "image/png",
            buffer: readFileSync(file),
          },
        },
      });
      expect(response.ok(), "POST " + path).toBe(true);
      return (await response.json()).data;
    },
  };
}

test("gestión real, inventario, imágenes y carrito sin reservar", async ({
  page,
  browserName,
}) => {
  test.setTimeout(90000);
  const name = "Perfume de prueba " + browserName + " " + Date.now();
  await page.goto("/es/admin/inventory");
  await expect(page).toHaveURL(/\/es\/admin\/login/);
  await page
    .locator('[name="username"]')
    .fill(process.env.BERONT_E2E_USERNAME ?? "");
  await page
    .locator('[name="password"]')
    .fill(process.env.BERONT_E2E_PASSWORD ?? "");
  await page.getByRole("button", { name: "Ingresar", exact: true }).click();
  await expect(page).toHaveURL(/\/es\/admin\/inventory/);
  const admin = await adminApi(page);
  const categories: { id: string; active: boolean }[] = await admin.call(
    "GET",
    "/api/v1/admin/catalog-options/categories",
  );
  const brand: Versioned = await admin.call("POST", "/api/v1/admin/brands", {
    name: "Casa de prueba " + browserName + " " + Date.now(),
    category_id: categories.find((category) => category.active)!.id,
  });
  const created: Versioned = await admin.call(
    "POST",
    "/api/v1/admin/products",
    {
      name,
      brand_id: brand.id,
      slug: "perfume-prueba-" + browserName + "-" + Date.now(),
      audience: "unisex",
      description_es: "Texto <script>window.berontInjected=true</script>",
      description_en: "English fragrance description.",
    },
  );
  const productId = created.id;
  const decant: Versioned = await admin.call(
    "POST",
    `/api/v1/admin/products/${productId}/variants`,
    { kind: "decant", volume_ml: "7.50", price: "9.99" },
  );
  const bottle: Versioned = await admin.call(
    "POST",
    `/api/v1/admin/products/${productId}/variants`,
    { kind: "full_bottle", volume_ml: "100.00", price: "100.00" },
  );
  const bottleId = bottle.id;
  await admin.upload(`/api/v1/admin/products/${productId}/images`, {
    alt_es: "Fotografía de pruebas",
  });
  const product: Versioned = await admin.call(
    "PATCH",
    `/api/v1/admin/products/${productId}`,
    { version: created.version, published: true },
  );
  await page.goto("/es/admin/inventory");
  await page.locator("#f-q").fill(name);
  await expect(page.locator(".inv-row")).toHaveCount(1);
  await page.locator("#f-toggle").click();
  for (const kind of ["bottle", "decant"]) {
    await page.locator("#f-kind").selectOption(kind);
    await expect(page.locator(`.inv-row[data-id="${productId}"]`)).toHaveCount(
      1,
    );
  }
  await page.locator("#f-kind").selectOption("");
  await page.locator("#f-toggle").click();
  await page.locator(".inv-row").click();
  await expect(page.locator("#edtab-info")).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await page.locator("#edtab-stock").click();
  await page.locator("#ed-ml").fill("20");
  await page.locator(`[data-units="${bottleId}"]`).fill("2");
  await page.locator('[data-reason="reasonRestock"]').click();
  await page.locator("#ed-reason").fill("Saldo de pruebas");
  await page.locator("[data-save]").click();
  await expect(page.locator("#toast")).toHaveText("Guardado · 2 cambios");
  await expect(page.locator(".inv-row .inv-row-stock")).toHaveText(
    "20 ml · 2 u.",
  );
  await page.goto("/es/catalog/decants?q=" + encodeURIComponent(name));
  await expect(page.locator(".studio-card")).toHaveCount(1);
  await page.locator(".studio-card").click();
  await expect(page.locator("[data-sizes] .size-button")).toHaveCount(1);
  await expect(page.locator("[data-scene-price]")).toHaveText("$9.99");
  await expect(page.locator("[data-scene-photo]")).toHaveAttribute(
    "src",
    /^\/media\/[a-f0-9]{32}-800\.webp$/,
  );
  await page.goto("/es/catalog/full-bottles?q=" + encodeURIComponent(name));
  await expect(page.locator(".cyl-item")).toHaveCount(1);
  await expect(page.locator("[data-name]")).toHaveText(name);
  await expect(page.locator("[data-price]")).toHaveText("$100.00");
  await expect(page.locator("[data-link]")).toHaveAttribute(
    "href",
    /\/es\/products\/.+\?kind=full_bottle/,
  );
  await page.locator("[data-add]").click();
  await expect(page.locator(".cart-link [data-cart-count]")).toHaveText("1");
  await expect(page.locator("[data-summary-total]")).toHaveText("$100.00");
  await page.locator(".cart-link").click();
  await expect(page.locator("#cart-items .cart-row")).toHaveCount(1);
  await expect(page.locator("#cart-items .cart-product-photo")).toHaveCount(1);
  await expect(page.locator("#cart-items .mini-vial")).toHaveCount(0);
  await page.locator("#clear-cart").click();
  await page.keyboard.press("Escape");
  await page.goto("/es/catalog/decants?q=" + encodeURIComponent(name));
  await page.locator(".studio-card").click();
  await page.locator("[data-scene-link]").click();
  const publicUrl = new URL(page.url()).pathname;
  await expect(page.locator(".sizes button")).toHaveText("7.50 ml");
  await expect(page.locator("#product-gallery img")).toHaveAttribute(
    "src",
    /^\/media\/[a-f0-9]{32}\.webp$/,
  );
  await expect(page.locator(".description")).toContainText("<script>");
  expect(
    await page.evaluate(() => Object.hasOwn(window, "berontInjected")),
  ).toBe(false);
  await page
    .getByRole("button", { name: "Agregar al carrito", exact: true })
    .click();
  await expect(page.locator(".cart-link [data-cart-count]")).toHaveText("1");
  await expect(page.locator("#cart-dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await page
    .locator(".presentation-kind a")
    .filter({ hasText: "Perfumes completos" })
    .click();
  await page
    .getByRole("button", { name: "Agregar al carrito", exact: true })
    .click();
  await expect(page.locator("#cart-items .cart-row")).toHaveCount(2);
  await expect(page.locator("#cart-total")).toHaveText("$109.99");
  await expect(page.locator("#continue-whatsapp")).toBeDisabled();
  await expect(page.locator("#whatsapp-unavailable")).toBeVisible();
  await page.keyboard.press("Escape");
  const inventory = await (
    await page.request.get("/api/v1/admin/inventory?page_size=48")
  ).json();
  expect(
    inventory.data.find(
      (item: { target_id: string }) => item.target_id === productId,
    ).amount,
  ).toBe("20.00");
  expect(
    inventory.data.find(
      (item: { target_id: string }) => item.target_id === bottleId,
    ).amount,
  ).toBe("2.00");
  await page.locator(".languages a").filter({ hasText: "EN" }).click();
  await page.locator(".cart-link").click();
  await expect(page.locator("#cart-title")).toHaveText("Cart");
  await expect(page.locator("#cart-total")).toHaveText("$109.99");
  await page.keyboard.press("Escape");
  const responsiveRoutes = [
    publicUrl,
    "/es/catalog/decants",
    "/es/catalog/full-bottles",
    "/es/checkout",
    "/es/admin/inventory",
    "/es/admin/login",
  ];
  for (const width of [320, 390, 600, 768, 840, 1024, 1200, 1440, 1600, 1920]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const route of responsiveRoutes) {
      await page.goto(route);
      await expect(page.locator("main h1")).toBeVisible();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        route,
      ).toBeLessThanOrEqual(width);
    }
  }
  await page.setViewportSize({ width: 1280, height: 1000 });
  await admin.call("PATCH", `/api/v1/admin/variants/${decant.id}`, {
    version: decant.version,
    price: "11.00",
  });
  await page.goto(publicUrl);
  await page.locator(".cart-link").click();
  await expect(page.locator("#cart-total")).toHaveText("$111.00");
  await admin.call("PATCH", `/api/v1/admin/products/${productId}`, {
    version: product.version,
    sold_out: true,
  });
  await page.goto(publicUrl);
  await page.locator(".cart-link").click();
  await expect(page.locator("#cart-notice")).toContainText("disponibilidad");
  await expect(page.locator("#continue-whatsapp")).toBeDisabled();
  await page.keyboard.press("Escape");
  await page.goto("/es/catalog/decants?q=" + encodeURIComponent(name));
  const soldCard = page.locator(".studio-card").filter({ hasText: name });
  const badge = soldCard.locator(".stock-badge");
  await expect(badge).toHaveText("Agotado");
  const look = await badge.evaluate((node) => {
    const card = node.closest(".studio-card")!;
    const box = card.getBoundingClientRect();
    const rect = node.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(card.querySelector("strong")!);
    const clear = [...range.getClientRects()].every(
      (line) =>
        line.bottom <= rect.top ||
        line.top >= rect.bottom ||
        line.right <= rect.left ||
        line.left >= rect.right,
    );
    return {
      color: getComputedStyle(node).color,
      corner:
        rect.top - box.top < box.height / 3 &&
        box.right - rect.right < box.width / 10,
      clear,
      stripe: getComputedStyle(card).boxShadow,
    };
  });
  expect(look.color).toBe("rgb(255, 138, 128)");
  expect(look.corner).toBe(true);
  expect(look.clear).toBe(true);
  expect(look.stripe).toContain("198, 40, 40");
  await soldCard.click();
  await expect(page.locator("[data-add]")).toHaveAttribute("data-soldout", "");
  await expect(page.locator("[data-add]")).toHaveCSS(
    "color",
    "rgb(255, 138, 128)",
  );
  await expect(page.locator("[data-add]")).toHaveCSS("opacity", "1");
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("beront.cart.v1") ?? "[]").length,
    ),
  ).toBe(2);
  await page.goto("/es/admin/inventory");
  await page.getByRole("button", { name: "Salir", exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/login/);
  expect((await page.request.get("/api/v1/admin/inventory")).status()).toBe(
    401,
  );
  await page.goto("/en/admin/inventory");
  await expect(page).toHaveURL(/\/en\/admin\/login/);
});

test("rutas protegidas, CSRF y límites del proxy", async ({ request }) => {
  const redirect = await request.get("/es/admin/inventory", {
    maxRedirects: 0,
  });
  expect(redirect.status()).toBe(302);
  expect(redirect.headers()["cache-control"]).toBe("no-store");
  expect(redirect.headers()["x-frame-options"]).toBe("DENY");
  expect((await request.get("/api/v1/admin/products")).status()).toBe(401);
  expect(
    (
      await request.post("/api/v1/admin/brands", {
        data: { name: "Prohibited" },
      })
    ).status(),
  ).toBe(403);
  expect(
    (
      await request.post("/api/v1/cart/quote", {
        data: "x".repeat(65537),
        headers: { "Content-Type": "application/json" },
      })
    ).status(),
  ).toBe(413);
  expect((await request.get("/api/not-approved")).status()).toBe(404);
  expect([400, 403]).toContain(
    (await request.get("/es/", { headers: { Host: "evil.example" } })).status(),
  );
});
