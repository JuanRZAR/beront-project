/** Índice del último elemento en la fila de `index`, según la posición superior de cada uno. */
export function rowEnd(tops: number[], index: number) {
  let end = index;
  while (end + 1 < tops.length && tops[end + 1] === tops[index]) end++;
  return end;
}

/* Bajo 840 px el estudio es de una columna: el detalle se abre bajo la tarjeta
   elegida en lugar de encima de la lista. */
export function bindInlineScene(
  root: HTMLElement,
  scene: HTMLElement,
  reduced: () => boolean,
) {
  const home = scene.parentElement!;
  const slot = document.createElement("li");
  const body = document.createElement("div");
  slot.className = "studio-inline";
  body.className = "studio-inline-body";
  slot.append(body);
  let opened: HTMLElement | null = null,
    run = 0;
  const active = () => root.getBoundingClientRect().width < 840;
  const cards = () => root.querySelectorAll<HTMLElement>(".studio-card");
  const margin = (card: HTMLElement) =>
    parseFloat(getComputedStyle(card).scrollMarginTop) || 0;
  function afterTransition(token: number, done: () => void) {
    const listener = (event: TransitionEvent) => {
      if (event.target !== slot) return;
      slot.removeEventListener("transitionend", listener);
      if (token === run) done();
    };
    slot.addEventListener("transitionend", listener);
  }
  function mark(card: HTMLElement | null) {
    cards().forEach((item) => {
      item.setAttribute("aria-expanded", String(item === card));
      item.setAttribute("aria-controls", scene.id);
    });
  }
  function position(card: HTMLElement) {
    const item = card.closest("li")!;
    const items = [...item.parentElement!.children].filter(
      (node) => node !== slot,
    ) as HTMLElement[];
    const end =
      items[
        rowEnd(
          items.map((node) => node.offsetTop),
          items.indexOf(item),
        )
      ]!;
    if (end.nextElementSibling !== slot) end.after(slot);
  }
  function restoreHome() {
    run++;
    home.prepend(scene);
    slot.remove();
    opened = null;
    delete root.dataset.inline;
  }
  function reveal(card: HTMLElement) {
    if (Math.abs(card.getBoundingClientRect().top - margin(card)) > 2)
      card.scrollIntoView({
        behavior: reduced() ? "auto" : "smooth",
        block: "start",
      });
  }
  function open(card: HTMLElement, animate: boolean, scroll = false) {
    const before = card.getBoundingClientRect().top;
    position(card);
    delete root.dataset.inlineParked;
    if (opened === card && !slot.hidden && scene.parentElement === body) {
      window.scrollBy(0, card.getBoundingClientRect().top - before);
      if (scroll) reveal(card);
      return;
    }
    const token = ++run;
    body.append(scene);
    root.dataset.inline = "";
    slot.removeAttribute("data-settled");
    const settle = () => slot.setAttribute("data-settled", "");
    if (animate && !reduced()) {
      slot.setAttribute("data-collapsed", "");
      slot.hidden = false;
      void slot.offsetHeight;
      slot.removeAttribute("data-collapsed");
      afterTransition(token, () => {
        settle();
        if (scroll) reveal(card);
      });
    } else {
      slot.hidden = false;
      slot.removeAttribute("data-collapsed");
      settle();
    }
    window.scrollBy(0, card.getBoundingClientRect().top - before);
    opened = card;
    mark(card);
    if (scroll) reveal(card);
  }
  function close() {
    const token = ++run;
    opened = null;
    mark(null);
    slot.removeAttribute("data-settled");
    if (reduced()) {
      slot.hidden = true;
      return;
    }
    slot.setAttribute("data-collapsed", "");
    afterTransition(token, () => (slot.hidden = true));
  }
  /** Mantiene el detalle en el documento sin mostrarlo, p. ej. al reemplazar resultados. */
  function park() {
    if (scene.parentElement === home && root.dataset.inlineParked !== undefined)
      return;
    restoreHome();
    root.dataset.inlineParked = "";
  }
  function detach() {
    if (
      scene.parentElement === home &&
      root.dataset.inline === undefined &&
      root.dataset.inlineParked === undefined
    )
      return;
    restoreHome();
    delete root.dataset.inlineParked;
    cards().forEach((card) => {
      card.removeAttribute("aria-expanded");
      card.removeAttribute("aria-controls");
    });
  }
  const isOpen = (card: HTMLElement) => opened === card && !slot.hidden;
  return { active, open, close, park, detach, isOpen };
}
