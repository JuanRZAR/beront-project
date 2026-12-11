const IGNORED = new Set(["q", "sort", "page", "page_size", "locale", "kind"]);

export function activeFilters(form: HTMLFormElement) {
  const seen = new Set<string>();
  for (const [key, value] of new FormData(form))
    if (typeof value === "string" && value.trim() && !IGNORED.has(key))
      seen.add(key + "=" + value.trim());
  return seen.size;
}

export function bindFilterPanels(scope: ParentNode = document) {
  scope
    .querySelectorAll<HTMLFormElement>("form.studio-filters")
    .forEach((form) => {
      const toggle = form.querySelector<HTMLButtonElement>(
          "[data-filters-toggle]",
        ),
        panel = form.querySelector<HTMLElement>("[data-filters-panel]"),
        badge = form.querySelector<HTMLElement>("[data-filters-count]"),
        spoken = form.querySelector<HTMLElement>("[data-filters-label]");
      if (!toggle || !panel || toggle.dataset.bound) return;
      toggle.dataset.bound = "";
      const setOpen = (open: boolean) => {
        panel.hidden = !open;
        toggle.setAttribute("aria-expanded", String(open));
      };
      const count = () => {
        const total = activeFilters(form);
        if (badge) {
          badge.textContent = String(total);
          badge.hidden = total === 0;
        }
        if (spoken)
          spoken.textContent = total
            ? (spoken.dataset.filtersLabel ?? "").replace("{n}", String(total))
            : "";
      };
      toggle.addEventListener("click", () => setOpen(panel.hidden));
      panel.addEventListener("keydown", (event) => {
        if (event.key !== "Escape") return;
        setOpen(false);
        toggle.focus();
      });
      form.addEventListener("change", count);
      count();
    });
}
