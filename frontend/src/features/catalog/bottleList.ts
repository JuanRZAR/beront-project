import { photoFor } from "../../shared/http/photos";
import { parsePerfume, type Perfume } from "./perfume";
import { addVariant } from "./summary";
import { bindInlineScene } from "./inline";
import { translate, money, number, type Locale } from "../../shared/i18n";
import { animateNumber, reducedMotion } from "../../shared/components/motion";

/* Lista de perfumes completos: el detalle se abre junto a la lista desde 840 px
   y bajo la tarjeta en pantallas más estrechas, como en Decants. */
export function bindBottleList(
  root: HTMLElement,
  onPick: (slug: string) => void,
) {
  const locale: Locale = document.documentElement.lang === "en" ? "en" : "es",
    t = translate(locale);
  const found = root.querySelector<HTMLElement>(".bottle-scene");
  if (!found) return { beforeSwap: () => {}, refresh: () => {} };
  const scene = found;
  const q = <T extends HTMLElement>(selector: string) =>
    scene.querySelector<T>(selector)!;
  const photo = q<HTMLImageElement>("[data-scene-photo]"),
    sizesBox = q("[data-scene-sizes]"),
    price = q("[data-scene-price]"),
    add = scene.querySelector<HTMLButtonElement>("[data-scene-add]"),
    addLabel = scene.querySelector<HTMLElement>("[data-scene-add-label]"),
    link = q<HTMLAnchorElement>("[data-scene-link]"),
    announce = q("[data-scene-announce]");
  const inline = bindInlineScene(root, scene, reducedMotion);
  let current: Perfume | null = null,
    chosen = 0,
    shownPrice = 0,
    collapsed = false;
  const cards = () => [
    ...root.querySelectorAll<HTMLElement>("[data-results] .studio-card"),
  ];
  const cardFor = (slug: string) =>
    cards().find((card) => parsePerfume(card.dataset.product)?.slug === slug);
  function paintSize() {
    const size = current?.variants[chosen];
    [...sizesBox.children].forEach((button, index) =>
      button.setAttribute("aria-pressed", String(index === chosen)),
    );
    if (!current || !size) return;
    const next = Number(size.price);
    animateNumber(price, shownPrice, next, (value) => money(value.toFixed(2)));
    shownPrice = next;
    if (add && addLabel) {
      add.disabled = !size.available;
      add.toggleAttribute("data-soldout", !size.available);
      addLabel.textContent = t(size.available ? "quickAdd" : "soldOut");
    }
    announce.textContent = `${current.brand} ${current.name}, ${number(size.volume)} ml, ${money(size.price)}`;
  }
  function buildSizes() {
    sizesBox.replaceChildren();
    current!.variants.forEach((size, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "size-button";
      const volume = document.createElement("strong"),
        amount = document.createElement("small");
      volume.textContent = number(size.volume) + " ml";
      amount.textContent = money(size.price);
      button.append(volume, amount);
      button.addEventListener("click", () => {
        chosen = index;
        paintSize();
      });
      sizesBox.append(button);
    });
  }
  function markCurrent() {
    const pressed = !(collapsed && inline.active());
    cards().forEach((card) =>
      card.setAttribute(
        "aria-pressed",
        String(
          pressed &&
            !!current &&
            parsePerfume(card.dataset.product)?.slug === current.slug,
        ),
      ),
    );
  }
  function layoutScene(animate: boolean) {
    if (!current) return;
    if (!inline.active()) {
      inline.detach();
      markCurrent();
      return;
    }
    const card = !collapsed ? cardFor(current.slug) : undefined;
    if (card) inline.open(card, animate, animate);
    else inline.park();
  }
  function select(card: HTMLElement) {
    const perfume = parsePerfume(card.dataset.product);
    if (!perfume) return;
    const first = current === null;
    current = perfume;
    collapsed = false;
    scene.hidden = false;
    root.dataset.hasSelection = "true";
    q("[data-scene-meta]").textContent =
      perfume.brand + (perfume.category ? " · " + perfume.category : "");
    q("[data-scene-name]").textContent = perfume.name;
    q("[data-scene-kind]").textContent =
      t("fullBottle") + " · " + perfume.audience;
    link.href = `/${locale}/products/${encodeURIComponent(perfume.slug)}?kind=full_bottle`;
    link.hidden = false;
    photo.classList.add("is-swapping");
    window.setTimeout(
      () => {
        if (perfume.image) {
          photo.src = photoFor(perfume.image.url, "scene");
          photo.alt = perfume.image.alt;
        }
        photo.hidden = !perfume.image;
        photo.classList.remove("is-swapping");
      },
      first || reducedMotion() ? 0 : 180,
    );
    chosen = Math.max(
      0,
      perfume.variants.findIndex((size) => size.available),
    );
    buildSizes();
    paintSize();
    markCurrent();
    layoutScene(true);
    onPick(perfume.slug);
  }
  function bindCards() {
    cards().forEach((card) =>
      card.addEventListener("click", (event) => {
        if (!inline.active() || !inline.isOpen(card)) {
          select(card);
          if (event.detail === 0 && !inline.active())
            (sizesBox.children[chosen] as HTMLElement | undefined)?.focus();
          return;
        }
        collapsed = true;
        markCurrent();
        inline.close();
      }),
    );
  }
  add?.addEventListener("click", () => {
    const size = current?.variants[chosen];
    if (!add || !addLabel || !current || !size?.available) return;
    if (!addVariant(size.id, add, current.image?.url)) return;
    addLabel.textContent = t("added");
    add.disabled = true;
    window.setTimeout(paintSize, 1400);
  });
  addEventListener("resize", () => layoutScene(false));
  bindCards();
  return {
    beforeSwap() {
      if (inline.active()) inline.park();
    },
    refresh() {
      bindCards();
      markCurrent();
      layoutScene(false);
    },
  };
}
