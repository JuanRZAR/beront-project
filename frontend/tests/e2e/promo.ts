import type { Page } from "@playwright/test";

// La ventana de la promoción se abre cada vez que se carga Inicio; las pruebas que no la revisan la
// cierran en cuanto aparece para poder seguir con la página.
export async function dismissPrizePromo(page: Page) {
  await page.addLocatorHandler(
    page.locator("dialog[data-prize-promo][open]"),
    async () => {
      await page.keyboard.press("Escape");
    },
  );
}
