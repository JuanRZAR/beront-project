import { lightPhoto } from "../../shared/http/photos";
import { ApiError, showError } from "../../shared/http/errors";
import type { Quote, QuoteLine } from "../../shared/http/contracts";
import { translate, money, number, type Locale } from "../../shared/i18n";
import { createStepper } from "../../shared/components/stepper";
import { toast } from "../../shared/components/toast";
import { bindDialogs, byId, el } from "../../shared/components/dom";
import {
  levelFor,
  miniVial,
  photoColor,
  vivid,
  css,
  FALLBACK,
  type Rgb,
} from "../../shared/components/vial";
import { cart } from "./store";
import { requestQuote, quoteFingerprint } from "./quote";
const locale: Locale = document.documentElement.lang === "en" ? "en" : "es",
  t = translate(locale);
const dialog = byId<HTMLDialogElement>("cart-dialog"),
  status = byId("cart-status"),
  notice = byId("cart-notice"),
  items = byId("cart-items"),
  summary = byId("cart-summary"),
  whatsapp = byId<HTMLButtonElement>("continue-whatsapp"),
  minimumBox = byId("decant-minimum"),
  minimumMeter = byId("decant-minimum-meter"),
  minimumMessage = byId("decant-minimum-message");
let current: Quote | null = null,
  epoch = 0,
  busy = false,
  origin: HTMLElement | null = null;
const remembered = new Map<string, QuoteLine>();
const belowMinimum = (quote: Quote | null) =>
  !!quote && Number(quote.decant_shortfall) > 0;
const canContinue = (quote: Quote | null) =>
  !!quote &&
  (!!quote.whatsapp_url || (belowMinimum(quote) && !quote.configuration_error));
function fill(text: string, values: Record<string, string>) {
  return text.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");
}
function blockedText(quote: Quote) {
  return fill(t("decantBlocked"), {
    subtotal: money(quote.decant_subtotal),
    minimum: money(quote.decant_minimum),
    shortfall: money(quote.decant_shortfall),
  });
}
function paintMinimum(quote: Quote | null) {
  const subtotal = quote ? Number(quote.decant_subtotal) : 0;
  minimumBox.hidden = !quote || subtotal <= 0;
  if (!quote || minimumBox.hidden) {
    minimumMessage.hidden = true;
    return;
  }
  const minimum = Number(quote.decant_minimum),
    missing = belowMinimum(quote),
    label = fill(t("decantMeter"), {
      subtotal: money(quote.decant_subtotal),
      minimum: money(quote.decant_minimum),
    });
  minimumBox.style.setProperty(
    "--decant-progress",
    String(Math.min(1, subtotal / minimum)),
  );
  minimumBox.classList.toggle("is-met", !missing);
  byId("decant-minimum-label").textContent = label;
  byId("decant-minimum-met").hidden = missing;
  byId("decant-minimum-missing").textContent = missing
    ? fill(t("decantMissing"), { amount: money(quote.decant_shortfall) })
    : "";
  minimumMeter.setAttribute("aria-valuemax", quote.decant_minimum);
  minimumMeter.setAttribute(
    "aria-valuenow",
    Math.min(subtotal, minimum).toFixed(2),
  );
  minimumMeter.setAttribute("aria-valuetext", missing ? label : t("decantMet"));
  if (!missing) {
    minimumMessage.hidden = true;
    minimumBox.classList.remove("is-alert");
  } else if (!minimumMessage.hidden)
    minimumMessage.textContent = blockedText(quote);
}
function showMinimum(quote: Quote) {
  minimumMessage.textContent = blockedText(quote);
  minimumMessage.hidden = false;
  minimumMessage.setAttribute("role", "alert");
  minimumBox.classList.remove("is-alert");
  void minimumBox.offsetWidth;
  minimumBox.classList.add("is-alert");
  minimumMessage.focus();
}
const colors = new Map<string, Rgb>();
function unavailableIds(error: unknown) {
  return new Set(
    error instanceof ApiError
      ? error.body.details
          .map((detail) => detail.variant_id)
          .filter((value): value is string => !!value)
      : [],
  );
}
function focusKey(): [string, string] | null {
  const active = document.activeElement as HTMLElement | null,
    row = active?.closest<HTMLElement>("[data-variant]");
  if (!row?.dataset.variant || !active) return null;
  return [
    row.dataset.variant,
    active.dataset.step ??
      ("size" in active.dataset
        ? "size"
        : active.matches("input")
          ? "input"
          : "remove"),
  ];
}
function restoreFocus(key: [string, string] | null) {
  if (!key) return;
  const row = items.querySelector<HTMLElement>(
    `[data-variant="${CSS.escape(key[0])}"]`,
  );
  const target = row?.querySelector<HTMLButtonElement>(
    key[1] === "input"
      ? "input"
      : key[1] === "remove"
        ? ".remove-item"
        : key[1] === "size"
          ? '[data-size][aria-pressed="true"]'
          : `[data-step="${key[1]}"]`,
  );
  if (target && !target.disabled) target.focus();
  else (row?.querySelector("input") ?? byId("cart-title")).focus();
}
function productVisual(line?: QuoteLine) {
  const visual = el("div", undefined, { class: "cart-row-visual" }),
    missing = el("span", line ? t("imageUnavailable") : "", {
      class: "cart-photo-missing hint",
    });
  if (line?.image_url) {
    const photo = document.createElement("img");
    photo.className = "cart-product-photo";
    photo.alt = `${line.brand_name} ${line.product_name}`;
    photo.decoding = "async";
    photo.addEventListener("error", () => photo.replaceWith(missing), {
      once: true,
    });
    photo.src = lightPhoto(line.image_url);
    visual.append(photo);
  } else visual.append(missing);
  if (line?.kind === "decant") {
    visual.classList.add("has-decant");
    const largest = Math.max(
      Number(line.volume_ml),
      ...(line.options ?? []).map((option) => Number(option.volume_ml)),
    );
    const vial = miniVial(levelFor(Number(line.volume_ml), largest), FALLBACK);
    visual.append(vial);
    const url = line.image_url;
    if (url)
      void (
        colors.has(url)
          ? Promise.resolve(colors.get(url)!)
          : photoColor(url).then((color) => colors.set(url, color).get(url)!)
      ).then((color) => vial.style.setProperty("--liquid", css(vivid(color))));
  }
  return visual;
}
function render(quote: Quote | null, unavailable = new Set<string>()) {
  const key = focusKey();
  const lines = cart.read();
  items.replaceChildren(
    ...lines.map((item) => {
      const line =
        quote?.items.find((entry) => entry.variant_id === item.variant_id) ??
        remembered.get(item.variant_id);
      const row = el("div", undefined, { class: "cart-row" });
      row.dataset.variant = item.variant_id;
      const name = line ? line.product_name : t("productUnavailable");
      const options = line?.options ?? [];
      const main = el("div", undefined, { class: "cart-row-main" });
      main.append(
        el("small", line ? line.brand_name : "", { class: "cart-row-brand" }),
        el("strong", name),
        el(
          "p",
          line
            ? t(line.kind === "decant" ? "decant" : "fullBottle") +
                " · " +
                number(line.volume_ml) +
                " ml"
            : "",
          { class: "hint" },
        ),
      );
      if (line && options.length > 1) {
        const sizes = el("div", undefined, {
          class: "cart-row-sizes",
          role: "group",
          "aria-label": t("changeSize") + " " + name,
        });
        for (const option of options) {
          const pressed = option.variant_id === item.variant_id;
          const pill = el("button", number(option.volume_ml) + " ml", {
            type: "button",
            "data-size": "",
            "aria-pressed": String(pressed),
          });
          pill.addEventListener("click", () => {
            if (pressed) return;
            try {
              cart.replace(item.variant_id, option.variant_id);
            } catch {
              toast(t("limit"));
              return;
            }
            render(quote, unavailable);
            void load();
          });
          sizes.append(pill);
        }
        main.append(sizes);
      }
      if (unavailable.has(item.variant_id))
        main.append(el("p", t("lineUnavailable"), { class: "danger-text" }));
      main.append(
        createStepper(
          locale,
          name,
          item.quantity,
          (value) => {
            cart.quantity(item.variant_id, value);
            void load();
          },
          () => toast(t("limit")),
        ),
      );
      const remove = el("button", t("remove"), {
        type: "button",
        class: "text-button remove-item",
        "aria-label": t("remove") + ": " + name,
      });
      remove.addEventListener("click", () => {
        cart.remove(item.variant_id);
        render(quote, unavailable);
        void load();
      });
      const side = el("div", undefined, { class: "cart-row-side" });
      side.append(
        el("strong", quote && line ? money(line.line_total) : "—", {
          class: "cart-row-total",
        }),
        remove,
      );
      row.append(productVisual(line), main, side);
      return row;
    }),
  );
  byId("cart-total").textContent = quote ? money(quote.total) : "—";
  summary.hidden = !quote || !lines.length;
  paintMinimum(quote);
  whatsapp.disabled = !canContinue(quote);
  byId("whatsapp-unavailable").hidden = !quote || canContinue(quote);
  restoreFocus(key);
}
async function load() {
  const request = ++epoch;
  current = null;
  notice.hidden = true;
  whatsapp.disabled = true;
  if (!cart.read().length) {
    status.textContent = t("emptyCart");
    render(null);
    return;
  }
  status.textContent = t("checking");
  try {
    const quote = await requestQuote(locale);
    if (request !== epoch) return;
    current = quote;
    quote.items.forEach((line) => remembered.set(line.variant_id, line));
    status.textContent = "";
    render(quote);
    if (!cart.persistent) {
      notice.textContent = t("storageUnavailable");
      notice.hidden = false;
    }
  } catch (error) {
    if (request !== epoch) return;
    status.textContent = "";
    render(null, unavailableIds(error));
    showError(notice, error, locale);
  }
}
function open(opener: HTMLElement | null) {
  origin = opener;
  if (!dialog.open) dialog.showModal();
  render(null);
  void load();
}
document.addEventListener("click", (event) => {
  const link = (event.target as HTMLElement).closest<HTMLElement>(
    "[data-open-cart]",
  );
  const mouse = event as MouseEvent;
  if (!link || mouse.button !== 0 || mouse.ctrlKey || mouse.metaKey) return;
  event.preventDefault();
  open(link);
});
window.addEventListener("beront:open-cart", (event) =>
  open((event as CustomEvent<HTMLElement | null>).detail),
);
dialog.addEventListener("close", () => {
  if (origin?.isConnected) origin.focus({ preventScroll: true });
});
window.addEventListener("storage", () => {
  cart.invalidate();
  if (dialog.open) void load();
});
byId("clear-cart").addEventListener("click", () => {
  for (const item of cart.read()) cart.remove(item.variant_id);
  void load();
});
document
  .getElementById("continue-checkout")
  ?.addEventListener("click", (event) => {
    if (!belowMinimum(current)) return;
    event.preventDefault();
    showMinimum(current!);
  });
whatsapp.addEventListener("click", async () => {
  if (!current || busy) return;
  if (belowMinimum(current)) {
    showMinimum(current);
    return;
  }
  const previous = quoteFingerprint(current),
    request = ++epoch,
    label = whatsapp.querySelector("span")!;
  busy = true;
  items.inert = true;
  whatsapp.disabled = true;
  label.textContent = t("checking");
  notice.hidden = true;
  try {
    const quote = await requestQuote(locale);
    if (request !== epoch) return;
    current = quote;
    render(quote);
    if (quoteFingerprint(quote) !== previous) {
      notice.textContent = t("updatedPrice");
      notice.hidden = false;
      return;
    }
    if (belowMinimum(quote)) {
      showMinimum(quote);
      return;
    }
    if (!quote.whatsapp_url) {
      notice.textContent = t("whatsappMissing");
      notice.hidden = false;
      return;
    }
    location.assign(quote.whatsapp_url);
  } catch (error) {
    if (request !== epoch) return;
    current = null;
    render(null, unavailableIds(error));
    showError(notice, error, locale);
  } finally {
    busy = false;
    items.inert = false;
    label.textContent = t("continueWhatsApp");
    whatsapp.disabled = !canContinue(current);
  }
});
bindDialogs(dialog);
