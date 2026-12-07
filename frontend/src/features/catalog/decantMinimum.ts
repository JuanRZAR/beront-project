const KEY = "beront.decantMinimum.v1";
const notice = document.getElementById(
  "decant-minimum-notice",
) as HTMLDialogElement | null;

function accepted() {
  try {
    return localStorage.getItem(KEY) === "accepted";
  } catch {
    return false;
  }
}

if (notice && !accepted()) {
  notice
    .querySelector("[data-decant-accept]")
    ?.addEventListener("click", () => {
      try {
        localStorage.setItem(KEY, "accepted");
      } catch {
        // Sin almacenamiento el aviso vuelve a mostrarse en la próxima visita.
      }
      notice.close();
    });
  notice
    .querySelector("[data-decant-cancel]")
    ?.addEventListener("click", () => notice.close());
  // Sin foco previo, el navegador seguiría desde la posición del aviso, tras el contenido.
  notice.addEventListener("close", () => {
    const active = document.activeElement;
    if (active && active !== document.body && !notice.contains(active)) return;
    const main = document.getElementById("main");
    if (!main) return;
    main.tabIndex = -1;
    main.focus({ preventScroll: true });
  });
  notice.showModal();
  notice.querySelector<HTMLElement>("h2")?.focus();
}
