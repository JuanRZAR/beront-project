import { api } from "../../shared/http/client";
import { FAMILIES, type Perfume } from "./reel";

// Ventana de la promoción: se abre cada vez que se carga Inicio si no hay otro aviso abierto. Las
// fotos (un perfume participante por familia) se piden solo al mostrarse o al abrir el menú.
let photos: Promise<Perfume[]> | null = null;

function pick() {
  photos ??= api<Perfume[]>("/api/v1/prize-wheel/showcase")
    .then((result) =>
      FAMILIES.flatMap((family) => {
        const group = result.data.filter(
          (perfume) =>
            perfume.family === family &&
            /^\/media\/[a-f0-9]{32}\.webp$/.test(perfume.image_url),
        );
        return group.length
          ? [group[Math.floor(Math.random() * group.length)]!]
          : [];
      }),
    )
    .catch(() => []);
  return photos;
}

async function decorate() {
  const chosen = await pick();
  for (const art of document.querySelectorAll<HTMLElement>(
    "[data-promo-art]",
  )) {
    if (art.querySelector("img")) continue;
    art.dataset.count = String(chosen.length);
    art.prepend(
      ...chosen.map((perfume) => {
        const image = document.createElement("img");
        image.src = perfume.image_url;
        image.alt = "";
        image.decoding = "async";
        return image;
      }),
    );
  }
}

const dialog = document.querySelector<HTMLDialogElement>("[data-prize-promo]");
if (dialog) {
  for (const button of dialog.querySelectorAll("[data-promo-close]"))
    button.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  const busy = () => {
    if (document.querySelector("dialog[open]")) return true;
    try {
      return Boolean(document.querySelector(":popover-open"));
    } catch {
      return false;
    }
  };
  // Tras los módulos de la página, que pueden abrir sus propios avisos, y sin esperar a las fotos.
  const open = () => {
    if (busy()) return;
    void decorate();
    dialog.showModal();
  };
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", open, { once: true });
  else open();
}
document
  .getElementById("main-menu-toggle")
  ?.addEventListener("click", () => void decorate());
