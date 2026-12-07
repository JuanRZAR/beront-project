import { api, jsonRequest } from "../../shared/http/client";
import { ApiError, errorMessage } from "../../shared/http/errors";
import dictionary from "../../shared/i18n/inventory";
import { toast } from "../../shared/components/toast";

type Locale = "es" | "en";
type Kind = "decant" | "full_bottle";
interface Stock {
  amount: string;
  version: number;
}
interface SheetVariant {
  id: string;
  kind: Kind;
  volume_ml: string;
  price: string;
  active: boolean;
  sold_out: boolean;
  presentation_active: boolean;
  version: number;
  stock: Stock | null;
}
interface SheetImage {
  id: string;
  asset_id: string;
  url: string;
  position: number;
  alt_es: string;
  alt_en: string;
  version: number;
}
interface Sheet {
  id: string;
  name: string;
  slug: string;
  brand: { id: string; name: string };
  classifications: string[];
  audience: string;
  description_es: string;
  description_en: string;
  accords: string[];
  usages: string[];
  profiles: string[];
  published: boolean;
  archived: boolean;
  sold_out: boolean;
  version: number;
  decant_stock: Stock | null;
  variants: SheetVariant[];
  images: SheetImage[];
}
interface Definition {
  id: string;
  slug: string;
  name_es: string;
  name_en: string;
  active?: boolean;
}
interface BrandRow {
  id: string;
  name: string;
  category_id: string;
  active: boolean;
  version: number;
}
interface PresentationRow {
  kind: Kind;
  volume_ml: string;
  active: boolean;
}
interface Boot {
  sheets?: Sheet[];
  brands: BrandRow[];
  categories: Definition[];
  audiences: Definition[];
  accords: Definition[];
  usages: Definition[];
  profiles: Definition[];
  presentations: PresentationRow[];
  canWrite: boolean;
  storeRequiresStock: boolean;
  adminId: string;
  username: string;
}
interface MovementRow {
  id: string;
  kind: Kind;
  product_id: string | null;
  product_name: string;
  brand_name: string;
  volume_ml: string | null;
  delta: string;
  balance_after: string;
  reason: string;
  actor_id: string;
  created_at: string;
}
interface AssetRow {
  id: string;
  url: string;
  name: string;
}
interface Var {
  id: string;
  kind: Kind;
  mlC: number;
  priceC: number;
  active: boolean;
  soldOut: boolean;
  version: number;
  units: number;
  stockVersion: number;
}
interface Photo {
  key: string;
  src: string;
  altEs: string;
  altEn: string;
  isNew?: boolean;
}
interface Product {
  id: string;
  name: string;
  brand: string;
  brandId: string;
  cls: string;
  aud: string;
  slug: string;
  descEs: string;
  descEn: string;
  accords: string[];
  usages: string[];
  profiles: string[];
  published: boolean;
  archived: boolean;
  soldOut: boolean;
  version: number;
  mlC: number | null;
  decantVersion: number;
  decants: Var[];
  bottles: Var[];
  photos: Photo[];
}
interface Added {
  tmp: string;
  kind: Kind;
  mlC: number;
  price: string;
  replaces: string | null;
  prevStatus: string | null;
}
interface Draft {
  mlText: string;
  units: Record<string, string>;
  vars: Record<string, { price: string; status: string; restore?: string }>;
  added: Added[];
  photos: Photo[];
  photoSel: number;
  reasonChip: string;
  reasonText: string;
  showErrors: boolean;
  triedPublish?: boolean;
  detailsOpen?: boolean;
  operation: string;
  sent?: string;
  info?: Info;
  published?: boolean;
  archived?: boolean;
  soldOut?: boolean;
  houseEdit?: HouseEdit | null;
}
type Option = "accords" | "usages" | "profiles";
interface Info {
  brandId: string;
  newBrandName: string;
  newBrandCat: string;
  name: string;
  aud: string;
  slug: string;
  slugTouched: boolean;
  descEs: string;
  descEn: string;
  accords: string[];
  usages: string[];
  profiles: string[];
}
interface HouseEdit {
  id: string;
  version: number;
  name: string;
  cat: string;
  active: boolean;
}
interface Bad {
  tab: string;
  sel: string;
  photo?: number;
  msg?: string;
}

const root = document.getElementById("inv");
const dataEl = document.getElementById("inv-data");
const boot: Boot | null = dataEl
  ? JSON.parse(dataEl.textContent || "{}")
  : null;

if (root && boot?.sheets) start(boot as Boot & { sheets: Sheet[] });

function start(boot: Boot & { sheets: Sheet[] }) {
  const PAGE_SIZE = 20;
  const LIB_PAGE = 12;
  const LOW_ML_C = 1500;
  const LOW_UNITS = 1;
  const MAX_PHOTOS = 5;
  const MAX_BYTES = 5 * 1024 * 1024;
  const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
  const EDIT_TABS = ["info", "stock", "pres", "photo"];
  const OPTIONS: Option[] = ["accords", "usages", "profiles"];
  const CREATE_TABS = ["info", "pres", "stock", "photo"];
  const NEW_TARGET = "__new__";
  const lang: Locale = document.documentElement.lang === "en" ? "en" : "es";

  const $ = <T extends Element = HTMLElement>(
    sel: string,
    scope: ParentNode = document,
  ) => scope.querySelector<T>(sel) as T;
  const $$ = <T extends Element = HTMLElement>(
    sel: string,
    scope: ParentNode = document,
  ) => [...scope.querySelectorAll<T>(sel)];
  const esc = (value: unknown) =>
    String(value).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c]!,
    );
  const cents = (text: string) => Math.round(Number(text) * 100);
  const icon = (name: string) =>
    `<svg class="inv-icon" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;
  const fold = (text: string) =>
    text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const plain = (c: number) => (c / 100).toFixed(2).replace(/\.00$/, "");
  const slugify = (text: string) =>
    fold(text)
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  const t = (key: string, vars: Record<string, string | number> = {}) =>
    (dictionary[lang][key] ?? dictionary.es[key] ?? key).replace(
      /\{(\w+)\}/g,
      (_, k) => String(vars[k] ?? ""),
    );
  const localeTag = lang === "es" ? "es-EC" : "en-US";
  const num = (c: number) =>
    new Intl.NumberFormat(localeTag, { maximumFractionDigits: 2 }).format(
      c / 100,
    );
  const dateFmt = new Intl.DateTimeFormat(localeTag, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/Guayaquil",
  });
  const defLabel = (rows: Definition[], slug: string) => {
    const row = rows.find((item) => item.slug === slug);
    return row ? (lang === "en" ? row.name_en : row.name_es) : slug;
  };
  const varName = (kind: Kind, mlC: number) =>
    kind === "decant"
      ? `Decant ${num(mlC)} ml`
      : t("bottleN", { ml: num(mlC) });
  const uuid = () =>
    typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) =>
          (
            +c ^
            (crypto.getRandomValues(new Uint8Array(1))[0]! & (15 >> (+c / 4)))
          ).toString(16),
        );

  function toModel(sheet: Sheet): Product {
    const toVar = (v: SheetVariant): Var => ({
      id: v.id,
      kind: v.kind,
      mlC: cents(v.volume_ml),
      priceC: cents(v.price),
      active: v.active,
      soldOut: v.sold_out,
      version: v.version,
      units: v.stock ? Number(v.stock.amount) : 0,
      stockVersion: v.stock?.version ?? 1,
    });
    return {
      id: sheet.id,
      name: sheet.name,
      brand: sheet.brand.name,
      brandId: sheet.brand.id,
      cls: sheet.classifications[0] ?? "",
      aud: sheet.audience,
      slug: sheet.slug,
      descEs: sheet.description_es,
      descEn: sheet.description_en,
      accords: [...sheet.accords],
      usages: [...sheet.usages],
      profiles: [...sheet.profiles],
      published: sheet.published && !sheet.archived,
      archived: sheet.archived,
      soldOut: sheet.sold_out,
      version: sheet.version,
      mlC: sheet.decant_stock ? cents(sheet.decant_stock.amount) : null,
      decantVersion: sheet.decant_stock?.version ?? 1,
      decants: sheet.variants.filter((v) => v.kind === "decant").map(toVar),
      bottles: sheet.variants
        .filter((v) => v.kind === "full_bottle")
        .map(toVar),
      photos: [...sheet.images]
        .sort((a, b) => a.position - b.position)
        .map((i) => ({
          key: i.asset_id,
          src: i.url,
          altEs: i.alt_es,
          altEn: i.alt_en,
        })),
    };
  }

  let products: Product[] = boot.sheets.map(toModel);
  let byId = new Map(products.map((p) => [p.id, p]));
  const configured: Record<Kind, Set<number>> = {
    decant: new Set(
      boot.presentations
        .filter((p) => p.kind === "decant")
        .map((p) => cents(p.volume_ml)),
    ),
    full_bottle: new Set(
      boot.presentations
        .filter((p) => p.kind === "full_bottle")
        .map((p) => cents(p.volume_ml)),
    ),
  };
  const brandList = () => {
    const map = new Map<string, { id: string; name: string; cls: string }>();
    for (const b of boot.brands) {
      const category = boot.categories.find((c) => c.id === b.category_id);
      map.set(b.id, { id: b.id, name: b.name, cls: category?.slug ?? "" });
    }
    return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
  };
  const activeOptions = (key: Option) =>
    boot[key].filter((row) => row.active !== false);
  const sameList = (a: string[], b: string[]) =>
    JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());

  const params = new URLSearchParams(location.search);
  const state = {
    q: "",
    stock: ["ok", "low", "out", "manual", "draft", "archived"].includes(
      params.get("stock") ?? "",
    )
      ? params.get("stock")!
      : "all",
    cls: "",
    aud: "",
    brand: "",
    kind: "",
    sort: "name",
    page: 1,
    filtersOpen: false,
    selected: null as string | null,
    creating: false,
    newProduct: null as Product | null,
    tab: params.get("tab") === "moves" ? "moves" : "perfumes",
    edTab: CREATE_TABS.includes(params.get("edtab") ?? "")
      ? params.get("edtab")!
      : "info",
    movesPid: null as string | null,
    draft: null as Draft | null,
    addForm: null as null | {
      kind: Kind;
      replaces: string | null;
      ml: string;
      price: string;
      error: string;
    },
    lib: null as null | {
      q: string;
      page: number;
      items: AssetRow[];
      total: number;
      mode: string;
      loading: boolean;
    },
    photoError: "",
    photoStatus: "",
    hiddenOpen: { decant: false, full_bottle: false } as Record<Kind, boolean>,
    pendingTarget: undefined as string | null | undefined,
    busy: false,
    movements: [] as MovementRow[],
    movesPage: 0,
    movesTotal: 0,
  };

  const editor = $("#editor");
  const app = $("#app");
  const edTabs = () => (state.creating ? CREATE_TABS : EDIT_TABS);
  const cur = () =>
    state.creating ? state.newProduct! : byId.get(state.selected!)!;

  /* Estado de existencias */
  function summary(p: Product) {
    const dec = p.decants.filter((v) => v.active);
    const bot = p.bottles.filter((v) => v.active);
    const units = bot.reduce((sum, b) => sum + b.units, 0);
    const mlC = p.mlC ?? 0;
    const out = (!dec.length || mlC === 0) && units === 0;
    const low =
      !out &&
      ((dec.length > 0 && mlC < LOW_ML_C) ||
        bot.some((b) => b.units <= LOW_UNITS));
    const manual =
      p.soldOut ||
      [...p.decants, ...p.bottles].some((v) => v.active && v.soldOut);
    return {
      out,
      low,
      manual,
      units,
      mlC,
      hasDec: dec.length > 0,
      hasBot: bot.length > 0,
      draft: !p.published,
      archived: p.archived,
    };
  }
  type Summary = ReturnType<typeof summary>;
  const STOCK_TEST: Record<string, (s: Summary) => boolean> = {
    all: () => true,
    ok: (s) => !s.out && !s.low,
    low: (s) => s.low,
    out: (s) => s.out,
    manual: (s) => s.manual,
    draft: (s) => s.draft,
    archived: (s) => s.archived,
  };

  function filtered() {
    const q = fold(state.q.trim());
    const list = products.filter((p) => {
      const s = summary(p);
      if (state.stock === "archived" ? !p.archived : p.archived) return false;
      if (q && !fold(p.brand + " " + p.name).includes(q)) return false;
      if (!STOCK_TEST[state.stock]!(s)) return false;
      if (state.cls && p.cls !== state.cls) return false;
      if (state.aud && p.aud !== state.aud) return false;
      if (state.brand && p.brandId !== state.brand) return false;
      if (state.kind === "bottle" && !p.bottles.length) return false;
      if (state.kind === "decant" && !p.decants.length) return false;
      return true;
    });
    if (state.sort !== "name") {
      const weight = (p: Product) => {
        const s = summary(p);
        return s.mlC + s.units * 10000;
      };
      list.sort((a, b) =>
        state.sort === "low" ? weight(a) - weight(b) : weight(b) - weight(a),
      );
    }
    return list;
  }

  /* Filtros */
  const option = (value: string, text: string, current: string) =>
    `<option value="${esc(value)}"${current === value ? " selected" : ""}>${esc(text)}</option>`;
  function renderFilters() {
    const all = products.filter((p) => !p.archived).map(summary);
    const n = (key: string) =>
      key === "archived"
        ? products.filter((p) => p.archived).length
        : all.filter(STOCK_TEST[key]!).length;
    $<HTMLSelectElement>("#f-stock").innerHTML = [
      ["all", "allStock"],
      ["ok", "stockOk"],
      ["low", "stockLow"],
      ["out", "stockOut"],
      ["manual", "stockManual"],
      ["draft", "stockDraft"],
      ["archived", "stockArchived"],
    ]
      .map(([v, key]) => option(v!, t(key!, { n: n(v!) }), state.stock))
      .join("");
    $("#f-cls").innerHTML =
      option("", t("all"), state.cls) +
      boot.categories
        .map((d) =>
          option(d.slug, lang === "en" ? d.name_en : d.name_es, state.cls),
        )
        .join("");
    $("#f-aud").innerHTML =
      option("", t("all"), state.aud) +
      boot.audiences
        .map((d) =>
          option(d.slug, lang === "en" ? d.name_en : d.name_es, state.aud),
        )
        .join("");
    const brands = [
      ...new Map(products.map((p) => [p.brandId, p.brand])).entries(),
    ].sort((a, b) => a[1].localeCompare(b[1]));
    $("#f-brand").innerHTML =
      option("", t("allHouses"), state.brand) +
      brands.map(([id, name]) => option(id, name, state.brand)).join("");
    $("#f-kind").innerHTML = [
      ["", "kindAll"],
      ["bottle", "kindBottle"],
      ["decant", "kindDecant"],
    ]
      .map(([v, key]) => option(v!, t(key!), state.kind))
      .join("");
    $("#f-sort").innerHTML = [
      ["name", "sortName"],
      ["low", "sortLow"],
      ["high", "sortHigh"],
    ]
      .map(([v, key]) => option(v!, t(key!), state.sort))
      .join("");
    const extra = [
      state.cls,
      state.aud,
      state.brand,
      state.kind,
      state.sort !== "name",
    ].filter(Boolean).length;
    const countEl = $("#f-count");
    countEl.hidden = extra === 0;
    countEl.textContent = String(extra);
  }
  const hasFilters = () =>
    Boolean(
      state.q ||
      state.stock !== "all" ||
      state.cls ||
      state.aud ||
      state.brand ||
      state.kind ||
      state.sort !== "name",
    );
  function clearFilters() {
    Object.assign(state, {
      q: "",
      stock: "all",
      cls: "",
      aud: "",
      brand: "",
      kind: "",
      sort: "name",
      page: 1,
    });
    $<HTMLInputElement>("#f-q").value = "";
    renderFilters();
    renderList();
  }
  function toggleFilters(open?: boolean) {
    state.filtersOpen = open ?? !state.filtersOpen;
    $("#f-more").hidden = !state.filtersOpen;
    $("#f-toggle").setAttribute("aria-expanded", String(state.filtersOpen));
  }

  /* Lista */
  function stockText(p: Product) {
    const s = summary(p);
    const parts = [];
    if (s.hasDec) parts.push(`${num(s.mlC)} ml`);
    if (s.hasBot) parts.push(`${s.units} ${t("units")}`);
    return parts.join(" · ") || "—";
  }
  function statusPill(p: Product) {
    const s = summary(p);
    const [cls, key] = p.archived
      ? ["draft", "archivedBadge"]
      : s.draft
        ? ["draft", "badgeDraft"]
        : s.out
          ? ["out", "badgeOut"]
          : s.manual
            ? ["manual", "badgeManual"]
            : s.low
              ? ["low", "badgeLow"]
              : [];
    return cls
      ? `<span class="inv-status inv-${cls}"><i class="inv-dot inv-${cls}" aria-hidden="true"></i>${esc(t(key!))}</span>`
      : "";
  }
  function rowHtml(p: Product, tabbable: boolean) {
    const photo = p.photos[0];
    return `<li><button type="button" class="inv-row" data-id="${p.id}" aria-pressed="${state.selected === p.id}" tabindex="${tabbable ? 0 : -1}">
      <span class="inv-thumb">${photo ? `<img src="${esc(photo.src)}" alt="" loading="lazy" decoding="async" width="60" height="120"/>` : ""}</span>
      <span class="inv-row-text"><small>${esc(p.brand)}</small><strong>${esc(p.name)}</strong></span>
      <span class="inv-row-meta"><span class="inv-row-stock">${esc(stockText(p))}</span>${statusPill(p)}</span>
      ${icon("next")}
    </button></li>`;
  }
  function renderList() {
    const list = filtered();
    const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    state.page = Math.min(state.page, pages);
    const slice = list.slice(
      (state.page - 1) * PAGE_SIZE,
      state.page * PAGE_SIZE,
    );
    const tabbableId = slice.some((p) => p.id === state.selected)
      ? state.selected
      : slice[0]?.id;
    $("#rows").innerHTML = slice
      .map((p) => rowHtml(p, p.id === tabbableId))
      .join("");
    $("#count").textContent =
      list.length === 1 ? t("countOne") : t("count", { n: list.length });
    $("#empty").hidden = list.length > 0;
    $("#f-clear").hidden = !hasFilters();
    $("#pager").innerHTML =
      pages > 1
        ? `<button type="button" class="inv-icon-button" data-page="${state.page - 1}" aria-label="${esc(t("prev"))}"${
            state.page === 1 ? " disabled" : ""
          }>${icon("previous")}</button><span>${esc(t("page", { p: state.page, n: pages }))}</span><button type="button" class="inv-icon-button" data-page="${
            state.page + 1
          }" aria-label="${esc(t("next"))}"${state.page === pages ? " disabled" : ""}>${icon("next")}</button>`
        : "";
  }

  /* Ficha: superposición en pantallas estrechas */
  const isOverlay = () =>
    !editor.hidden &&
    !$("#panel-perfumes").hidden &&
    getComputedStyle(editor).position === "fixed";
  const BACKGROUND = [
    ".admin-sidebar",
    ".admin-topbar",
    ".inv-page-head",
    ".inv-list",
    ".main-menu-launcher",
    ".skip",
  ];
  function syncOverlay() {
    const overlay = isOverlay();
    document.body.classList.toggle("inv-editing", overlay);
    BACKGROUND.forEach((sel) =>
      $$(sel).forEach((el) => ((el as HTMLElement).inert = overlay)),
    );
    if (overlay) {
      editor.setAttribute("role", "dialog");
      editor.setAttribute("aria-modal", "true");
      document.documentElement.style.overflow = "hidden";
    } else {
      editor.removeAttribute("role");
      editor.removeAttribute("aria-modal");
      document.documentElement.style.overflow = "";
    }
  }

  /* Borrador */
  const statusOf = (v: Var) =>
    !v.active ? "off" : v.soldOut ? "soldout" : "sale";
  function newDraft(p: Product): Draft {
    return {
      mlText: p.mlC === null ? "0" : plain(p.mlC),
      units: Object.fromEntries(p.bottles.map((b) => [b.id, String(b.units)])),
      vars: Object.fromEntries(
        [...p.decants, ...p.bottles].map((v) => [
          v.id,
          { price: (v.priceC / 100).toFixed(2), status: statusOf(v) },
        ]),
      ),
      added: [],
      photos: p.photos.map((ph) => ({ ...ph })),
      photoSel: 0,
      reasonChip: "",
      reasonText: "",
      showErrors: false,
      operation: uuid(),
      info: {
        brandId: p.brandId,
        newBrandName: "",
        newBrandCat: "",
        name: p.name,
        aud: p.aud,
        slug: p.slug,
        slugTouched: true,
        descEs: p.descEs,
        descEn: p.descEn,
        accords: [...p.accords],
        usages: [...p.usages],
        profiles: [...p.profiles],
      },
      published: p.published,
      archived: p.archived,
      soldOut: p.soldOut,
      houseEdit: null,
    };
  }
  function houseChanged(d: Draft) {
    const h = d.houseEdit;
    if (!h) return false;
    const brand = boot.brands.find((b) => b.id === h.id);
    return (
      !brand ||
      h.name.trim() !== brand.name ||
      h.cat !== brand.category_id ||
      h.active !== brand.active
    );
  }
  function detailsChanged(p: Product, d: Draft) {
    const i = d.info!;
    return (
      i.name.trim() !== p.name ||
      i.brandId !== p.brandId ||
      i.aud !== p.aud ||
      i.slug.trim() !== p.slug ||
      i.descEs !== p.descEs ||
      i.descEn !== p.descEn ||
      d.published !== p.published ||
      d.archived !== p.archived ||
      d.soldOut !== p.soldOut ||
      houseChanged(d) ||
      OPTIONS.some((k) => !sameList(i[k], p[k]))
    );
  }
  const parseMl = (text: string) => {
    const clean = String(text).trim().replace(",", ".");
    return /^\d{1,5}(\.\d{1,2})?$/.test(clean)
      ? Math.round(Number(clean) * 100)
      : null;
  };
  const parseUnits = (text: string | undefined) =>
    /^\d{1,4}$/.test(String(text ?? "").trim()) ? Number(text) : null;
  const parsePositive = (text: string) => {
    const c = parseMl(text);
    return c !== null && c > 0 ? c : null;
  };
  const allVariants = (p: Product) => [...p.decants, ...p.bottles];
  const sameAlts = (a: Photo, b: Photo) =>
    a.altEs.trim() === b.altEs && a.altEn.trim() === b.altEn;

  interface Change {
    tab: string;
    type: string;
    id?: string;
    before?: number;
    after?: number;
  }
  function changes(p: Product, d: Draft): Change[] {
    const list: Change[] = [];
    if (detailsChanged(p, d)) list.push({ tab: "info", type: "data" });
    if (p.decants.length) {
      const ml = parseMl(d.mlText);
      if (ml !== null && ml !== (p.mlC ?? 0))
        list.push({ tab: "stock", type: "ml", before: p.mlC ?? 0, after: ml });
    }
    p.bottles.forEach((b) => {
      const u = parseUnits(d.units[b.id]);
      if (u !== null && u !== b.units)
        list.push({
          tab: "stock",
          type: "units",
          id: b.id,
          before: b.units,
          after: u,
        });
    });
    allVariants(p).forEach((v) => {
      const dv = d.vars[v.id]!;
      const price = parsePositive(dv.price);
      if (price !== null && price !== v.priceC)
        list.push({ tab: "pres", type: "price", id: v.id });
      if (dv.status !== statusOf(v))
        list.push({ tab: "pres", type: "status", id: v.id });
    });
    d.added.forEach((a) => list.push({ tab: "pres", type: "add", id: a.tmp }));
    const photosChanged =
      d.photos.length !== p.photos.length ||
      d.photos.some(
        (ph, i) => ph.key !== p.photos[i]!.key || !sameAlts(ph, p.photos[i]!),
      );
    if (photosChanged) list.push({ tab: "photo", type: "photos" });
    return list;
  }
  const stockChanges = (list: Change[]) =>
    list.filter((c) => c.tab === "stock");
  const reasonValue = (d: Draft) => {
    const chipText = d.reasonChip ? t(d.reasonChip) : "";
    const text = d.reasonText.trim();
    return chipText && text ? `${chipText}: ${text}` : chipText || text;
  };
  function invalidFields(p: Product, d: Draft): Bad[] {
    const bad: Bad[] = [];
    const errs = infoErrors(d);
    INFO_ORDER.forEach((k) => {
      if (errs[k]) bad.push({ tab: "info", sel: `[data-info="${k}"]` });
    });
    if (d.houseEdit) {
      const name = d.houseEdit.name.trim();
      if (
        !name ||
        boot.brands.some(
          (b) => b.id !== d.houseEdit!.id && fold(b.name) === fold(name),
        )
      )
        bad.push({ tab: "info", sel: "[data-house=name]" });
    }
    if (
      d.published &&
      !d.archived &&
      !allVariants(p).some((v) => d.vars[v.id]!.status !== "off") &&
      !d.added.length
    )
      bad.push({
        tab: "pres",
        sel: '[data-add-open="decant"]',
        msg: t("needVisible"),
      });
    if (p.decants.length && parseMl(d.mlText) === null)
      bad.push({ tab: "stock", sel: "#ed-ml" });
    p.bottles.forEach(
      (b) =>
        parseUnits(d.units[b.id]) === null &&
        bad.push({ tab: "stock", sel: `[data-units="${b.id}"]` }),
    );
    allVariants(p).forEach(
      (v) =>
        parsePositive(d.vars[v.id]!.price) === null &&
        bad.push({ tab: "pres", sel: `[data-price="${v.id}"]` }),
    );
    d.added.forEach(
      (a) =>
        parsePositive(a.price) === null &&
        bad.push({ tab: "pres", sel: `[data-price="${a.tmp}"]` }),
    );
    d.photos.forEach(
      (ph, i) =>
        !ph.altEs.trim() &&
        bad.push({ tab: "photo", sel: '[data-alt="es"]', photo: i }),
    );
    return bad;
  }
  function hasPending() {
    if (state.busy) return true;
    if (state.creating) return Boolean(state.draft && createDirty(state.draft));
    if (!state.selected || !state.draft) return false;
    const p = cur();
    return (
      changes(p, state.draft).length > 0 ||
      invalidFields(p, state.draft).length >
        invalidFields(p, newDraft(p)).length
    );
  }

  /* Plantillas */
  function stepper(o: {
    minusAttr: string;
    plusAttr: string;
    minusLabel: string;
    plusLabel: string;
    inputAttrs: string;
    unit: string;
  }) {
    return `<div class="inv-stepper">
      <button type="button" class="inv-icon-button" ${o.minusAttr} aria-label="${esc(o.minusLabel)}">${icon("minus")}</button>
      <input type="text" autocomplete="off" ${o.inputAttrs}/>
      <button type="button" class="inv-icon-button" ${o.plusAttr} aria-label="${esc(o.plusLabel)}">${icon("plus")}</button>
      <span class="inv-unit">${o.unit}</span>
    </div>`;
  }

  function stockPanel(p: Product, d: Draft) {
    const activeDec = p.decants.filter((v) => v.active);
    const decBlock = p.decants.length
      ? `<section class="inv-block" aria-labelledby="sec-dec">
          <div class="inv-block-head">
            <h3 id="sec-dec">${icon("decant")}${esc(t("decSection"))}</h3>
            <span>${esc(
              activeDec.length
                ? t("decShared", {
                    list: activeDec.map((v) => `${num(v.mlC)} ml`).join(", "),
                  })
                : t("decNoActive"),
            )}</span>
          </div>
          <div class="inv-stock-row">
            <p class="inv-big-number">${num(p.mlC ?? 0)}<small>${esc(t("current"))}</small></p>
            <div class="inv-stock-fields">
              <label class="inv-label" for="ed-ml">${esc(t("newStock"))}</label>
              ${stepper({
                minusAttr: 'data-step-ml="-100"',
                plusAttr: 'data-step-ml="100"',
                minusLabel: t("minusMl"),
                plusLabel: t("plusMl"),
                inputAttrs: `id="ed-ml" inputmode="decimal" value="${esc(d.mlText)}" aria-describedby="ed-ml-delta ed-ml-error"`,
                unit: "ml",
              })}
              <div class="inv-quick" role="group" aria-label="${esc(t("quickAdd"))}">
                ${[10, 50, 100].map((n) => `<button type="button" data-step-ml="${n * 100}">+${n} ml</button>`).join("")}
              </div>
              <p class="inv-delta" id="ed-ml-delta" aria-live="polite"></p>
              <p class="inv-field-error" id="ed-ml-error" hidden>${esc(t("invalidMl"))}</p>
            </div>
          </div>
        </section>`
      : "";
    const bottleBlock = `<section class="inv-block" aria-labelledby="sec-bot">
        <div class="inv-block-head"><h3 id="sec-bot">${icon("bottle")}${esc(t("bottleSection"))}</h3></div>
        ${
          p.bottles.length
            ? `<ul class="inv-unit-list">${p.bottles
                .map(
                  (b) => `<li class="inv-stock-row">
                    <p class="inv-big-number">${b.units}<small>${esc(t("unitsOf", { ml: num(b.mlC) }))}${b.active ? "" : ` · ${esc(t("offTag"))}`}</small></p>
                    <div class="inv-stock-fields">
                      <label class="inv-label" for="units-${b.id}">${esc(t("newStock"))}</label>
                      ${stepper({
                        minusAttr: `data-step-units="-1" data-for="${b.id}"`,
                        plusAttr: `data-step-units="1" data-for="${b.id}"`,
                        minusLabel: t("unitsMinus", { ml: num(b.mlC) }),
                        plusLabel: t("unitsPlus", { ml: num(b.mlC) }),
                        inputAttrs: `id="units-${b.id}" inputmode="numeric" data-units="${b.id}" value="${esc(d.units[b.id])}" aria-describedby="delta-${b.id} err-${b.id}"`,
                        unit: esc(t("units")),
                      })}
                      <p class="inv-delta" id="delta-${b.id}" data-unit-delta="${b.id}"></p>
                      <p class="inv-pres-note inv-warn" data-unit-vis="${b.id}"></p>
                      <p class="inv-field-error" id="err-${b.id}" hidden>${esc(t("invalidUnits"))}</p>
                    </div>
                  </li>`,
                )
                .join("")}</ul>`
            : `<p class="inv-ed-hint">${esc(t("bottleNone"))}</p>
               <button type="button" class="inv-text-button" data-goto-add="full_bottle">${icon("plus")}${esc(t("bottleAdd"))}</button>`
        }
      </section>`;
    const reasonBlock = `<section class="inv-block inv-reason" aria-labelledby="sec-reason" data-reason-block hidden>
        <div class="inv-block-head"><h3 id="sec-reason">${esc(t("reasonSection"))}</h3></div>
        <div class="inv-reasons" role="group" aria-labelledby="sec-reason">
          ${["reasonRestock", "reasonCount", "reasonLoss", "reasonFix"]
            .map(
              (k) =>
                `<button type="button" data-reason="${k}" aria-pressed="${d.reasonChip === k}">${esc(t(k))}</button>`,
            )
            .join("")}
        </div>
        <label class="inv-field"><span>${esc(t("reasonDetail"))}</span>
          <input type="text" id="ed-reason" maxlength="250" autocomplete="off" value="${esc(d.reasonText)}" aria-describedby="ed-reason-error"/>
        </label>
        <p class="inv-field-error" id="ed-reason-error" hidden>${esc(t("reasonRequired"))}</p>
      </section>`;
    return `${decBlock}${bottleBlock}${reasonBlock}
      <button type="button" class="inv-text-button" data-see-moves>${icon("history")}${esc(t("seeMoves"))}</button>`;
  }

  function newMeasureNote(kind: Kind, text: string) {
    const mlC = parsePositive(text);
    return mlC !== null && !configured[kind].has(mlC)
      ? t("newMeasureHint", { ml: num(mlC) })
      : "";
  }
  function addFormHtml(p: Product, kind: Kind) {
    const f = state.addForm;
    if (!f || f.kind !== kind) {
      return `<button type="button" class="inv-button inv-outline inv-add-button" data-add-open="${kind}">${icon("plus")}${esc(
        t(kind === "decant" ? "addDecant" : "addBottle"),
      )}</button>`;
    }
    const replaced = f.replaces
      ? allVariants(p).find((v) => v.id === f.replaces)
      : null;
    const title = replaced
      ? t("replaceTitle", { ml: num(replaced.mlC) })
      : t(kind === "decant" ? "addTitleDecant" : "addTitleBottle");
    return `<div class="inv-add-form" role="group" aria-labelledby="add-title">
        <p class="inv-add-title" id="add-title">${esc(title)}</p>
        <div class="inv-add-fields">
          <label class="inv-field"><span>${esc(t("measure"))}</span>
            <span class="inv-ml-input"><input type="text" inputmode="decimal" autocomplete="off" data-add-ml value="${esc(
              f.ml,
            )}" aria-describedby="add-hint add-new add-error"/><span aria-hidden="true">ml</span></span>
          </label>
          <label class="inv-field"><span>${esc(t("price"))}</span>
            <span class="inv-money-input"><span aria-hidden="true">$</span><input type="text" inputmode="decimal" autocomplete="off" data-add-price value="${esc(
              f.price,
            )}" aria-describedby="add-error"/></span>
          </label>
        </div>
        <p class="inv-ed-hint" id="add-hint">${esc(replaced ? t("addHint") + " " + t("replaceHint", { ml: num(replaced.mlC) }) : t("addHint"))}</p>
        <p class="inv-ed-hint" id="add-new" data-add-new>${esc(newMeasureNote(kind, f.ml))}</p>
        <p class="inv-field-error" id="add-error" role="alert"${f.error ? "" : " hidden"}>${esc(f.error)}</p>
        <div class="inv-form-actions">
          <button type="button" class="inv-button inv-outline" data-add-cancel>${esc(t("cancel"))}</button>
          <button type="button" class="inv-button" data-add-confirm>${esc(t(replaced ? "replace" : "add"))}</button>
        </div>
      </div>`;
  }
  function presRow(kind: Kind, v: Var, d: Draft) {
    const name = varName(kind, v.mlC);
    const dv = d.vars[v.id]!;
    const repl = d.added.find((a) => a.replaces === v.id);
    const shown = repl ? repl.prevStatus : dv.status;
    return `<li class="inv-pres">
        <span class="inv-pres-ml">${num(v.mlC)} ml</span>
        <span class="inv-money-input"><span aria-hidden="true">$</span><input type="text" inputmode="decimal" autocomplete="off" data-price="${v.id}" value="${esc(
          dv.price,
        )}" aria-label="${esc(t("priceOf", { name }))}" aria-describedby="note-${v.id}"/></span>
        <select data-status="${v.id}" aria-label="${esc(t("statusOf", { name }))}"${repl ? " disabled" : ""}>
          ${[
            ["sale", "stSale"],
            ["soldout", "stSold"],
          ]
            .map(
              ([val, key]) =>
                `<option value="${val}"${shown === val ? " selected" : ""}>${esc(t(key!))}</option>`,
            )
            .join("")}
        </select>
        <span class="inv-pres-actions">${
          repl
            ? ""
            : `<button type="button" class="inv-icon-button" data-replace="${v.id}" data-kind="${kind}" aria-label="${esc(
                t("replaceOf", { name }),
              )}">${icon("swap")}</button><button type="button" class="inv-icon-button" data-hide="${v.id}" aria-label="${esc(
                t("hideOf", { name }),
              )}">${icon("eye-off")}</button>`
        }</span>
        <p class="inv-pres-note" id="note-${v.id}" data-note="${v.id}"></p>
      </li>`;
  }
  function hiddenRow(kind: Kind, v: Var, d: Draft) {
    const name = varName(kind, v.mlC);
    const pending = statusOf(v) !== "off";
    return `<li class="inv-pres inv-hidden-row">
        <span class="inv-pres-ml">${num(v.mlC)} ml</span>
        <span class="inv-pres-state">$${esc(d.vars[v.id]!.price)}</span>
        <span class="inv-pres-actions"><button type="button" class="inv-button inv-outline inv-small" data-show="${v.id}" aria-label="${esc(
          t("showOf", { name }),
        )}">${icon("eye")}${esc(t("show"))}</button></span>
        <p class="inv-pres-note">${pending ? esc(t("hiddenPending")) : ""}</p>
      </li>`;
  }
  function addedNote(p: Product, a: Added) {
    const old = a.replaces
      ? allVariants(p).find((v) => v.id === a.replaces)
      : null;
    return [
      old ? t("noteReplaces", { ml: num(old.mlC) }) : "",
      a.kind !== "full_bottle"
        ? ""
        : state.creating
          ? t("noteNewBottleCreate")
          : boot.storeRequiresStock
            ? t("noteNewBottle")
            : "",
    ]
      .filter(Boolean)
      .join(" ");
  }
  function newRow(p: Product, a: Added) {
    const name = varName(a.kind, a.mlC);
    return `<li class="inv-pres inv-is-new">
        <span class="inv-pres-ml">${num(a.mlC)} ml <span class="inv-tag">${esc(t("newTag"))}</span></span>
        <span class="inv-money-input"><span aria-hidden="true">$</span><input type="text" inputmode="decimal" autocomplete="off" data-price="${a.tmp}" value="${esc(
          a.price,
        )}" aria-label="${esc(t("priceOf", { name }))}" aria-describedby="note-${a.tmp}"/></span>
        <span class="inv-pres-state">${esc(t("stSale"))}</span>
        <span class="inv-pres-actions"><button type="button" class="inv-icon-button" data-remove-new="${a.tmp}" aria-label="${esc(
          t("removeNew", { name }),
        )}">${icon("close")}</button></span>
        <p class="inv-pres-note" id="note-${a.tmp}" data-note="${a.tmp}">${esc(addedNote(p, a))}</p>
      </li>`;
  }
  function presPanel(p: Product, d: Draft) {
    const isReplaced = (v: Var) => d.added.some((a) => a.replaces === v.id);
    const block = (kind: Kind, title: string, list: Var[]) => {
      const visible = list.filter(
        (v) => d.vars[v.id]!.status !== "off" || isReplaced(v),
      );
      const hidden = list.filter(
        (v) => d.vars[v.id]!.status === "off" && !isReplaced(v),
      );
      const added = d.added.filter((a) => a.kind === kind);
      const iconName = kind === "decant" ? "decant" : "bottle";
      return `<section class="inv-block" aria-labelledby="sec-${kind}">
        <div class="inv-block-head"><h3 id="sec-${kind}">${icon(iconName)}${esc(t(title))}</h3></div>
        ${
          visible.length || added.length
            ? `<ul class="inv-pres-list">
                <li class="inv-pres-head" aria-hidden="true"><span>ml</span><span>${esc(t("price"))}</span><span>${esc(t("status"))}</span><span></span></li>
                ${visible.map((v) => presRow(kind, v, d)).join("")}${added.map((a) => newRow(p, a)).join("")}</ul>`
            : ""
        }
        ${kind === "full_bottle" ? `<p class="inv-ed-hint inv-warn-text" data-bottle-vis hidden>${esc(t("bottleNoneVisible"))}</p>` : ""}
        ${addFormHtml(p, kind)}
        ${
          hidden.length
            ? `<details class="inv-hidden-group" data-hidden-group="${kind}"${state.hiddenOpen[kind] ? " open" : ""}>
                <summary>${icon("eye-off")}${esc(t("hiddenGroup", { n: hidden.length }))}</summary>
                <p class="inv-ed-hint">${esc(t("hiddenHint"))}</p>
                <ul class="inv-pres-list">${hidden.map((v) => hiddenRow(kind, v, d)).join("")}</ul>
              </details>`
            : ""
        }
      </section>`;
    };
    return `${block("decant", "presDecants", p.decants)}${block("full_bottle", "presBottles", p.bottles)}
      <p class="inv-ed-hint inv-rule">${esc(t("presRule"))}</p>`;
  }

  function libraryHtml() {
    const lib = state.lib!;
    const own = new Set(state.draft!.photos.map((ph) => ph.key));
    const shown = lib.items.filter((it) => !own.has(it.id));
    return `<div class="inv-library" role="group" aria-labelledby="lib-title">
        <div class="inv-library-head">
          <p class="inv-add-title" id="lib-title">${esc(t(lib.mode === "replace" ? "libTitleReplace" : "libTitle"))}</p>
          <button type="button" class="inv-icon-button" data-lib-close aria-label="${esc(t("libClose"))}">${icon("close")}</button>
        </div>
        <div class="inv-search-field inv-small">
          ${icon("search")}
          <label class="sr-only" for="lib-q">${esc(t("libSearch"))}</label>
          <input id="lib-q" type="search" maxlength="120" autocomplete="off" placeholder="${esc(t("libSearch"))}" value="${esc(lib.q)}"/>
        </div>
        <ul class="inv-lib-grid" data-lib-grid>${
          lib.loading && !lib.items.length
            ? `<li class="inv-muted">${esc(t("libLoading"))}</li>`
            : shown.length
              ? shown
                  .map(
                    (it) =>
                      `<li><button type="button" class="inv-lib-item" data-lib-pick="${esc(it.id)}"><img src="${esc(
                        it.url,
                      )}" alt="" loading="lazy" decoding="async" width="60" height="120"/><span>${esc(it.name)}</span></button></li>`,
                  )
                  .join("")
              : `<li class="inv-muted">${esc(t("libEmpty"))}</li>`
        }</ul>
        ${lib.items.length < lib.total ? `<button type="button" class="inv-button inv-outline" data-lib-more>${esc(t("libMore"))}</button>` : ""}
      </div>`;
  }
  function photoPanel(_p: Product, d: Draft) {
    const sel = d.photos[d.photoSel];
    const n = d.photos.length;
    const write = boot.canWrite;
    const stage = sel
      ? `<figure class="inv-photo-stage" aria-label="${esc(t("photoStage"))}">
          <img src="${esc(sel.src)}" alt="${esc(lang === "en" && sel.altEn ? sel.altEn : sel.altEs)}"/>
          <figcaption>${d.photoSel === 0 ? `<span class="inv-tag">${icon("star")}${esc(t("photoMain"))}</span>` : ""}${
            sel.isNew
              ? `<span class="inv-tag">${esc(t("photoNew"))}</span>`
              : ""
          }</figcaption>
        </figure>`
      : `<p class="inv-photo-empty">${icon("photo")}${esc(t("noPhotos"))}</p>`;
    const strip = n
      ? `<ul class="inv-photo-strip">${d.photos
          .map(
            (ph, i) =>
              `<li><button type="button" class="inv-strip-item" data-photo-sel="${i}" aria-pressed="${i === d.photoSel}" aria-label="${esc(
                t("photoN", { i: i + 1, n }) +
                  (i === 0 ? " · " + t("photoMain") : ""),
              )}"><img src="${esc(ph.src)}" alt="" width="60" height="120"/></button></li>`,
          )
          .join("")}</ul>`
      : "";
    const full = n >= MAX_PHOTOS;
    const libFor = (mode: string) =>
      state.lib && state.lib.mode === mode ? libraryHtml() : "";
    const selectedBlock = sel
      ? `<section class="inv-block" aria-labelledby="sel-photo-title">
          <div class="inv-block-head"><h3 id="sel-photo-title">${icon("photo")}${esc(t("selectedPhoto", { i: d.photoSel + 1, n }))}</h3></div>
          ${
            write
              ? `<div class="inv-photo-actions">
            <label class="inv-button inv-outline inv-file-button">
              <input type="file" accept="${IMAGE_TYPES.join(",")}" data-replace-upload aria-describedby="photo-hint photo-error"/>
              ${icon("upload")}<span>${esc(t("replacePhoto"))}</span>
            </label>
            <button type="button" class="inv-button inv-outline" data-lib-open="replace">${icon("swap")}${esc(t("replaceFromLib"))}</button>
            ${d.photoSel > 0 ? `<button type="button" class="inv-button inv-outline" data-make-main>${icon("star")}${esc(t("makeMain"))}</button>` : ""}
            <button type="button" class="inv-button inv-outline inv-danger" data-remove-photo>${icon("trash")}${esc(t("removePhoto"))}</button>
          </div>
          <p class="inv-ed-hint">${esc(t("removeHint"))}</p>`
              : ""
          }
          ${libFor("replace")}
          <div class="inv-alt-fields">
            <label class="inv-field"><span>${esc(t("altEs"))}</span>
              <input type="text" maxlength="160" autocomplete="off" data-alt="es" value="${esc(sel.altEs)}" aria-describedby="alt-hint alt-error"/>
            </label>
            <label class="inv-field"><span>${esc(t("altEn"))}</span>
              <input type="text" maxlength="160" autocomplete="off" data-alt="en" value="${esc(sel.altEn)}" aria-describedby="alt-hint"/>
            </label>
          </div>
          <p class="inv-ed-hint" id="alt-hint">${esc(t("altHint"))}</p>
          <p class="inv-field-error" id="alt-error" hidden>${esc(t("altRequired"))}</p>
        </section>`
      : "";
    const addBlock = write
      ? `<section class="inv-block" aria-labelledby="add-photo-title">
        <div class="inv-block-head"><h3 id="add-photo-title">${icon("plus")}${esc(t(n ? "addPhoto" : "addFirstPhoto"))}</h3></div>
        <div class="inv-photo-actions">
          <label class="inv-button inv-outline inv-file-button"${full ? ' data-disabled=""' : ""}>
            <input type="file" accept="${IMAGE_TYPES.join(",")}" data-upload aria-describedby="photo-hint photo-error"${full ? " disabled" : ""}/>
            ${icon("upload")}<span>${esc(t("upload"))}</span>
          </label>
          <button type="button" class="inv-button inv-outline" data-lib-open="add"${full ? " disabled" : ""}>${icon("photo")}${esc(t("fromLibrary"))}</button>
        </div>
        ${libFor("add")}
      </section>`
      : "";
    return `<div class="inv-photo-grid">
        <div class="inv-photo-media">${stage}${strip}</div>
        <div class="inv-photo-side">
          <p class="inv-ed-hint" id="photo-status" role="status"${state.photoStatus ? "" : " hidden"}>${esc(state.photoStatus)}</p>
          <p class="inv-field-error" id="photo-error" role="alert"${state.photoError ? "" : " hidden"}>${esc(state.photoError)}</p>
          ${selectedBlock}
          ${addBlock}
          <p class="inv-ed-hint" id="photo-hint">${esc(t("photoHint"))}</p>
        </div>
      </div>`;
  }

  /* Nuevo perfume */
  const blankProduct = (): Product => ({
    id: "new",
    name: "",
    brand: "",
    brandId: "",
    cls: "",
    aud: "",
    slug: "",
    descEs: "",
    descEn: "",
    accords: [],
    usages: [],
    profiles: [],
    published: false,
    archived: false,
    soldOut: false,
    version: 1,
    mlC: 0,
    decantVersion: 1,
    decants: [],
    bottles: [],
    photos: [],
  });
  function newCreateDraft(): Draft {
    return {
      ...newDraft(blankProduct()),
      info: {
        brandId: "",
        newBrandName: "",
        newBrandCat: "",
        name: "",
        aud: "",
        slug: "",
        slugTouched: false,
        descEs: "",
        descEn: "",
        accords: [],
        usages: [],
        profiles: [],
      },
    };
  }
  function brandOf(info: Info) {
    if (info.brandId === "new")
      return {
        id: "new",
        name: info.newBrandName.trim(),
        cls: boot.categories.find((c) => c.id === info.newBrandCat)?.slug ?? "",
      };
    return (
      brandList().find((b) => b.id === info.brandId) || {
        id: "",
        name: "",
        cls: "",
      }
    );
  }
  function altDefault() {
    const info = state.draft!.info!;
    return `${brandOf(info).name} ${info.name.trim()}`.trim();
  }
  function createDirty(d: Draft) {
    const i = d.info!;
    return Boolean(
      i.brandId ||
      i.newBrandName.trim() ||
      i.name.trim() ||
      i.aud ||
      i.descEs.trim() ||
      i.descEn.trim() ||
      OPTIONS.some((k) => i[k].length) ||
      d.added.length ||
      d.photos.length,
    );
  }
  function infoErrors(d: Draft) {
    const i = d.info!;
    const errs: Record<string, string> = {};
    if (!i.brandId) errs.brandId = t("errBrand");
    else if (i.brandId === "new") {
      const name = i.newBrandName.trim();
      if (!name) errs.newBrandName = t("errBrandName");
      else if (brandList().some((b) => fold(b.name) === fold(name)))
        errs.newBrandName = t("errBrandDup");
      if (!i.newBrandCat) errs.newBrandCat = t("errBrandCat");
    }
    const name = i.name.trim();
    const brand = brandOf(i);
    const self = state.creating ? "" : state.selected;
    if (!name) errs.name = t("errName");
    else if (name.length > 120 || /[\x00-\x1f\x7f]/.test(name))
      errs.name = t("errName");
    else if (
      brand.id &&
      brand.id !== "new" &&
      products.some(
        (p) =>
          p.id !== self &&
          p.brandId === brand.id &&
          fold(p.name) === fold(name),
      )
    )
      errs.name = t("errNameDup", { name, brand: brand.name });
    if (!i.aud) errs.aud = t("errAud");
    const slug = i.slug.trim();
    if (!slug && !i.slugTouched) return errs;
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) errs.slug = t("errSlug");
    else if (products.some((p) => p.id !== self && p.slug === slug))
      errs.slug = t("errSlugDup");
    return errs;
  }
  const INFO_ORDER = [
    "name",
    "brandId",
    "aud",
    "newBrandName",
    "newBrandCat",
    "slug",
  ];
  function createInvalid(d: Draft, publish: boolean): Bad[] {
    const bad: Bad[] = [];
    const errs = infoErrors(d);
    INFO_ORDER.forEach((k) => {
      if (!errs[k]) return;
      if (k === "slug") d.detailsOpen = true;
      bad.push({ tab: "info", sel: `[data-info="${k}"]` });
    });
    d.added.forEach(
      (a) =>
        parsePositive(a.price) === null &&
        bad.push({ tab: "pres", sel: `[data-price="${a.tmp}"]` }),
    );
    if (d.added.some((a) => a.kind === "decant") && parseMl(d.mlText) === null)
      bad.push({ tab: "stock", sel: "#ed-ml" });
    d.added.forEach(
      (a) =>
        a.kind === "full_bottle" &&
        parseUnits(d.units[a.tmp]) === null &&
        bad.push({ tab: "stock", sel: `[data-units="${a.tmp}"]` }),
    );
    d.photos.forEach(
      (ph, i) =>
        !ph.altEs.trim() &&
        bad.push({ tab: "photo", sel: '[data-alt="es"]', photo: i }),
    );
    if (publish && !d.added.length)
      bad.push({
        tab: "pres",
        sel: '[data-add-open="decant"]',
        msg: t("needPres"),
      });
    if (publish && !d.photos.length)
      bad.push({ tab: "photo", sel: "[data-upload]", msg: t("needPhoto") });
    return bad;
  }
  function infoPanel(p: Product, d: Draft) {
    const i = d.info!;
    const brands = brandList();
    const field = (
      key: string,
      labelText: string,
      control: string,
      hint = "",
      wide = false,
    ) => `<div class="inv-field${wide ? " inv-wide" : ""}" data-field="${key}">
        <label for="info-${key}">${esc(labelText)}</label>
        ${control}
        ${hint}
        <p class="inv-field-error" id="err-info-${key}" hidden></p>
      </div>`;
    const sel = (key: string, placeholder: string, opts: [string, string][]) =>
      `<select id="info-${key}" data-info="${key}" aria-describedby="err-info-${key}">
        <option value="">${esc(placeholder)}</option>${opts
          .map(
            ([v, txt]) =>
              `<option value="${esc(v)}"${(i as unknown as Record<string, unknown>)[key] === v ? " selected" : ""}>${esc(txt)}</option>`,
          )
          .join("")}
      </select>`;
    const brand = brandOf(i);
    const canEditHouse =
      boot.canWrite && !state.creating && i.brandId && i.brandId !== "new";
    const options = OPTIONS.map((key) => {
      const rows = activeOptions(key);
      return `<fieldset class="inv-classification-group"><legend>${esc(t(key))}</legend>${
        rows.length
          ? `<div class="inv-classification-options">${rows
              .map(
                (row) =>
                  `<label><input type="checkbox" data-option="${key}" value="${esc(row.slug)}"${
                    i[key].includes(row.slug) ? " checked" : ""
                  }/><span>${esc(lang === "en" ? row.name_en : row.name_es)}</span></label>`,
              )
              .join("")}</div>`
          : `<p class="inv-ed-hint">${esc(t("noDefinitions"))}</p>`
      }</fieldset>`;
    }).join("");
    const h = d.houseEdit;
    const house = h
      ? `<section class="inv-house-editor inv-block" aria-labelledby="house-title">
          <div class="inv-block-head"><h3 id="house-title">${esc(t("editHouse"))}</h3><button type="button" class="inv-text-button" data-cancel-house>${esc(t("cancel"))}</button></div>
          <p class="inv-ed-hint">${esc(t("houseShared"))}</p>
          <div class="inv-info-grid">
            <div class="inv-field"><label for="house-name">${esc(t("newHouseName"))}</label><input id="house-name" type="text" data-house="name" maxlength="100" autocomplete="off" value="${esc(h.name)}" aria-describedby="err-house-name"/><p class="inv-field-error" id="err-house-name" hidden></p></div>
            <div class="inv-field"><label for="house-cat">${esc(t("houseCategory"))}</label><select id="house-cat" data-house="cat">${boot.categories
              .map((c) =>
                option(c.id, lang === "en" ? c.name_en : c.name_es, h.cat),
              )
              .join("")}</select></div>
            <label class="inv-lifecycle-check"><input type="checkbox" data-house="active"${h.active ? " checked" : ""}/><span>${esc(t("houseActive"))}</span></label>
          </div>
        </section>`
      : "";
    return `<section class="inv-block" aria-label="${esc(t("edInfo"))}">
        <div class="inv-info-grid">
          ${field(
            "name",
            t("perfumeName"),
            `<input type="text" id="info-name" data-info="name" maxlength="120" autocomplete="off" value="${esc(i.name)}" aria-describedby="err-info-name"/>`,
            "",
            true,
          )}
          ${field(
            "brandId",
            t("house"),
            sel("brandId", t("chooseHouse"), [
              ...brands.map((b) => [b.id, b.name] as [string, string]),
              ["new", t("newHouseOpt")],
            ]),
            `<p class="inv-ed-hint" data-cat-hint${brand.cls && i.brandId !== "new" ? "" : " hidden"}>${esc(
              brand.cls && i.brandId !== "new"
                ? t("categoryFromHouse", {
                    cat: defLabel(boot.categories, brand.cls),
                  })
                : "",
            )}</p>${
              canEditHouse && !h
                ? `<button type="button" class="inv-text-button" data-edit-house>${esc(t("editHouse"))}</button>`
                : ""
            }`,
          )}
          ${field(
            "aud",
            t("audience"),
            sel(
              "aud",
              t("chooseAudience"),
              boot.audiences.map((a) => [
                a.slug,
                lang === "en" ? a.name_en : a.name_es,
              ]),
            ),
          )}
          <div class="inv-new-house" data-new-house${i.brandId === "new" ? "" : " hidden"}>
            ${field(
              "newBrandName",
              t("newHouseName"),
              `<input type="text" id="info-newBrandName" data-info="newBrandName" maxlength="100" autocomplete="off" value="${esc(
                i.newBrandName,
              )}" aria-describedby="err-info-newBrandName"/>`,
            )}
            ${field(
              "newBrandCat",
              t("houseCategory"),
              sel(
                "newBrandCat",
                t("chooseCategory"),
                boot.categories.map((c) => [
                  c.id,
                  lang === "en" ? c.name_en : c.name_es,
                ]),
              ),
            )}
          </div>
        </div>
      </section>${house}${state.creating ? "" : lifecyclePanel(p, d)}
      <details class="inv-more-details" data-details${d.detailsOpen ? " open" : ""}>
        <summary>${esc(t("moreDetails"))}</summary>
        <div class="inv-info-grid">
          ${field(
            "slug",
            t("slugLabel"),
            `<span class="inv-slug-input"><span aria-hidden="true">/${lang}/products/</span><input type="text" id="info-slug" data-info="slug" maxlength="160" autocomplete="off" value="${esc(
              i.slug,
            )}" aria-describedby="slug-hint err-info-slug"/></span>`,
            `<p class="inv-ed-hint" id="slug-hint">${esc(t("slugHint"))}</p>`,
            true,
          )}
          <label class="inv-field inv-wide"><span>${esc(t("descEs"))}</span><textarea data-info="descEs" maxlength="5000" lang="es">${esc(i.descEs)}</textarea></label>
          <label class="inv-field inv-wide"><span>${esc(t("descEn"))}</span><textarea data-info="descEn" maxlength="5000" lang="en">${esc(i.descEn)}</textarea></label>
        </div>
        <div class="inv-classification-groups">${options}</div>
      </details>`;
  }
  function lifecyclePanel(_p: Product, d: Draft) {
    const status = d.archived
      ? "archivedBadge"
      : d.published
        ? "visibleBadge"
        : "hiddenBadge";
    const disabled = boot.canWrite ? "" : " disabled";
    const actions = d.archived
      ? `<button class="inv-button inv-outline" type="button" data-lifecycle="restore"${disabled}>${esc(t("restore"))}</button>`
      : `<button class="inv-button inv-outline" type="button" data-lifecycle="${d.published ? "hide" : "show"}"${disabled}>${icon(
          d.published ? "eye-off" : "eye",
        )}${esc(t(d.published ? "hideProduct" : "showProduct"))}</button><button class="inv-text-button" type="button" data-lifecycle="archive"${disabled}>${esc(
          t("archiveProduct"),
        )}</button>`;
    return `<section class="inv-visibility-card inv-block" aria-labelledby="visibility-title">
        <div class="inv-block-head"><h3 id="visibility-title" data-visibility-title tabindex="-1">${esc(t("visibility"))}</h3><span class="inv-tag">${esc(t(status))}</span></div>
        <p class="inv-ed-hint">${esc(t(d.archived ? "archiveHelp" : "visibilityHelp"))}</p>
        <div class="inv-lifecycle-actions">${actions}</div>
        <label class="inv-lifecycle-check"><input type="checkbox" data-product-sold${d.soldOut ? " checked" : ""}${disabled}/><span>${esc(t("soldProduct"))}</span></label>
        <p class="inv-ed-hint">${esc(t("applyOnSave"))}</p>
      </section>`;
  }
  function createStockPanel(_p: Product, d: Draft) {
    const dec = d.added.filter((a) => a.kind === "decant");
    const bot = d.added.filter((a) => a.kind === "full_bottle");
    if (!dec.length && !bot.length) {
      return `<p class="inv-ed-hint">${esc(t("noPresYet"))}</p>
        <button type="button" class="inv-text-button" data-goto-tab="pres">${icon("plus")}${esc(t("gotoPres"))}</button>`;
    }
    const decBlock = dec.length
      ? `<section class="inv-block" aria-labelledby="sec-dec">
          <div class="inv-block-head">
            <h3 id="sec-dec">${icon("decant")}${esc(t("initialDecants"))}</h3>
            <span>${esc(t("decShared", { list: dec.map((a) => `${num(a.mlC)} ml`).join(", ") }))}</span>
          </div>
          <div class="inv-stock-row">
            <p class="inv-big-number"><span data-init-ml>${esc(num(parseMl(d.mlText) ?? 0))}</span><small>${esc(t("initialMl"))}</small></p>
            <div class="inv-stock-fields">
              <label class="inv-label" for="ed-ml">${esc(t("initialStock"))}</label>
              ${stepper({
                minusAttr: 'data-step-ml="-100"',
                plusAttr: 'data-step-ml="100"',
                minusLabel: t("minusMl"),
                plusLabel: t("plusMl"),
                inputAttrs: `id="ed-ml" inputmode="decimal" value="${esc(d.mlText)}" aria-describedby="ed-ml-error"`,
                unit: "ml",
              })}
              <div class="inv-quick" role="group" aria-label="${esc(t("quickAdd"))}">
                ${[10, 50, 100].map((n) => `<button type="button" data-step-ml="${n * 100}">+${n} ml</button>`).join("")}
              </div>
              <p class="inv-field-error" id="ed-ml-error" hidden>${esc(t("invalidMl"))}</p>
            </div>
          </div>
        </section>`
      : "";
    const botBlock = bot.length
      ? `<section class="inv-block" aria-labelledby="sec-bot">
          <div class="inv-block-head"><h3 id="sec-bot">${icon("bottle")}${esc(t("bottleSection"))}</h3></div>
          <ul class="inv-unit-list">${bot
            .map(
              (a) => `<li class="inv-stock-row">
                <p class="inv-big-number"><span data-init-units="${a.tmp}">${esc(String(parseUnits(d.units[a.tmp]) ?? 0))}</span><small>${esc(
                  t("initialUnits", { ml: num(a.mlC) }),
                )}</small></p>
                <div class="inv-stock-fields">
                  <label class="inv-label" for="units-${a.tmp}">${esc(t("initialStock"))}</label>
                  ${stepper({
                    minusAttr: `data-step-units="-1" data-for="${a.tmp}"`,
                    plusAttr: `data-step-units="1" data-for="${a.tmp}"`,
                    minusLabel: t("unitsMinus", { ml: num(a.mlC) }),
                    plusLabel: t("unitsPlus", { ml: num(a.mlC) }),
                    inputAttrs: `id="units-${a.tmp}" inputmode="numeric" data-units="${a.tmp}" value="${esc(d.units[a.tmp])}" aria-describedby="err-${a.tmp}"`,
                    unit: esc(t("units")),
                  })}
                  <p class="inv-field-error" id="err-${a.tmp}" hidden>${esc(t("invalidUnits"))}</p>
                </div>
              </li>`,
            )
            .join("")}</ul>
        </section>`
      : "";
    return `${decBlock}${botBlock}<p class="inv-ed-hint">${esc(t("initialNote"))}</p>`;
  }

  const PANELS: Record<string, (p: Product, d: Draft) => string> = {
    info: infoPanel,
    stock: (p, d) =>
      state.creating ? createStockPanel(p, d) : stockPanel(p, d),
    pres: presPanel,
    photo: photoPanel,
  };
  const TAB_KEYS: Record<string, string> = {
    info: "edInfo",
    stock: "edStock",
    pres: "edPres",
    photo: "edPhoto",
  };
  const photoThumb = (photo?: Photo) =>
    photo
      ? `<img src="${esc(photo.src)}" alt="" width="60" height="120"/>`
      : `<span class="inv-ed-photo-empty">${icon("bottle")}</span>`;

  function headText(d: Draft) {
    const info = d.info!;
    const brand = brandOf(info);
    const meta = [
      brand.cls ? defLabel(boot.categories, brand.cls) : "",
      info.aud ? defLabel(boot.audiences, info.aud) : "",
    ]
      .filter(Boolean)
      .join(" · ");
    return {
      brand: brand.name || t("newProduct"),
      name: info.name.trim() || t("newProduct"),
      meta,
    };
  }
  function footerHtml(p: Product) {
    if (!boot.canWrite)
      return `<span class="inv-pending">${esc(t("readOnly"))}</span>`;
    if (state.creating) {
      return `<span class="inv-pending" data-pending aria-live="polite"></span>
        <button type="button" class="inv-button inv-outline" data-close-create>${esc(t("cancel"))}</button>
        <button type="button" class="inv-button inv-outline" data-create="draft">${esc(t("saveDraft"))}</button>
        <button type="button" class="inv-button inv-champagne" data-create="publish">${esc(t("publish"))}</button>`;
    }
    return `<span class="inv-pending" data-pending aria-live="polite"></span>
        <button type="button" class="inv-button inv-outline" data-discard>${esc(t("discard"))}</button>
        <button type="button" class="inv-button inv-champagne" data-save>${esc(t("save"))}</button>${
          p.published || p.archived
            ? ""
            : `<button type="button" class="inv-button" data-publish>${esc(t("publish"))}</button>`
        }`;
  }
  function renderEditor() {
    const p = cur();
    const head = headText(state.draft!);
    restoreAccessibility();
    editor.innerHTML = `<div class="inv-ed-body">
        <div class="inv-ed-head">
          <span class="inv-ed-photo">${photoThumb(state.draft!.photos[0])}</span>
          <div class="inv-ed-title">
            <p class="inv-ed-brand" data-head-brand>${esc(head.brand)}</p>
            <h2 id="ed-name" tabindex="-1" data-head-name>${esc(head.name)}</h2>
            <p class="inv-ed-meta"><span data-head-meta>${esc(head.meta)}</span>${
              state.creating || !p.published || p.archived
                ? ` <span class="inv-tag">${esc(t(p.archived ? "archivedBadge" : "badgeDraft"))}</span>`
                : ""
            }</p>
          </div>
          <div class="inv-ed-controls"><div data-editor-accessibility></div><button type="button" class="inv-icon-button inv-ed-close" data-close aria-label="${esc(t("close"))}">${icon("close")}</button></div>
        </div>
        <div class="inv-leave-warning" data-leave role="alert" hidden>
          <p data-leave-text></p>
          <div><button type="button" class="inv-button inv-outline" data-leave-discard>${esc(t("leaveDiscard"))}</button><button type="button" class="inv-button" data-leave-stay>${esc(
            t("leaveStay"),
          )}</button></div>
        </div>
        <div class="inv-ed-tabs" role="tablist" aria-label="${esc(t("edTabs"))}">
          ${edTabs()
            .map(
              (k) =>
                `<button type="button" role="tab" id="edtab-${k}" aria-controls="edpanel-${k}" aria-selected="${state.edTab === k}" tabindex="${
                  state.edTab === k ? 0 : -1
                }" data-edtab="${k}">${esc(t(TAB_KEYS[k]!))}<i class="inv-tab-dot" data-dot="${k}" aria-hidden="true" hidden></i><span class="sr-only" data-dot-sr="${k}" hidden> · ${esc(
                  t("tabChanged"),
                )}</span></button>`,
            )
            .join("")}
        </div>
        ${edTabs()
          .map(
            (k) =>
              `<div class="inv-ed-panel" role="tabpanel" id="edpanel-${k}" aria-labelledby="edtab-${k}" tabindex="-1"${state.edTab === k ? "" : " hidden"}></div>`,
          )
          .join("")}
      </div>
      <p class="inv-create-error" data-create-error role="alert" hidden></p>
      <div class="inv-ed-actions${state.creating ? " inv-create" : ""}">${footerHtml(p)}</div>`;
    edTabs().forEach(renderPanel);
    const widget = a11yWidget();
    if (widget) $("[data-editor-accessibility]", editor).append(widget);
    updateEditor();
  }
  const a11yHome = $(".admin-account");
  const a11yWidget = () => $<HTMLElement>(".a11y");
  function restoreAccessibility() {
    const widget = a11yWidget();
    if (!widget || !a11yHome || widget.parentElement === a11yHome) return;
    const panel = $<HTMLElement>("#a11y-panel");
    try {
      if (panel?.matches(":popover-open")) panel.hidePopover();
    } catch {
      panel?.removeAttribute("open");
    }
    a11yHome.insertBefore(widget, $(".admin-account > span") ?? null);
  }
  function renderPanel(tab: string) {
    const p = cur();
    const panel = $(`#edpanel-${tab}`, editor);
    if (!p || !panel) return;
    panel.innerHTML = PANELS[tab]!(p, state.draft!);
    if (tab === "photo")
      $(".inv-ed-photo", editor).innerHTML = photoThumb(state.draft!.photos[0]);
  }
  function setEdTab(tab: string, focus?: string) {
    state.edTab = tab;
    $$("[data-edtab]", editor).forEach((b) => {
      const on = b.dataset.edtab === tab;
      b.setAttribute("aria-selected", String(on));
      b.tabIndex = on ? 0 : -1;
      if (on && focus === "tab") b.focus();
    });
    edTabs().forEach((k) => ($(`#edpanel-${k}`, editor).hidden = k !== tab));
    if (state.creating && tab === "stock") {
      renderPanel("stock");
      updateEditor();
    }
    updateUrl();
  }

  function setText(sel: string, text: string, scope: ParentNode = editor) {
    const el = $(sel, scope);
    if (el) el.textContent = text;
  }
  function updateEditor() {
    const p = cur();
    const d = state.draft;
    if (!p || !d) return;
    if (state.creating) return updateCreate(p, d);
    updateDetails(d);
    const ml = parseMl(d.mlText);
    const effMl = ml ?? p.mlC ?? 0;
    const mlInput = $<HTMLInputElement>("#ed-ml", editor);
    if (mlInput) {
      const delta = (ml ?? 0) - (p.mlC ?? 0);
      const deltaEl = $("#ed-ml-delta", editor);
      deltaEl.className =
        "inv-delta" +
        (ml !== null && delta > 0
          ? " inv-up"
          : ml !== null && delta < 0
            ? " inv-down"
            : "");
      deltaEl.textContent =
        ml !== null && delta !== 0
          ? `${num(p.mlC ?? 0)} → ${num(ml)} ml (${delta > 0 ? "+" : "−"}${num(Math.abs(delta))})`
          : "";
      mlInput.setAttribute("aria-invalid", String(ml === null));
      $("#ed-ml-error", editor).hidden = ml !== null;
    }
    p.bottles.forEach((b) => {
      const u = parseUnits(d.units[b.id]);
      const input = $(`[data-units="${b.id}"]`, editor);
      if (!input) return;
      input.setAttribute("aria-invalid", String(u === null));
      $(`#err-${b.id}`, editor).hidden = u !== null;
      const delta = (u ?? b.units) - b.units;
      const el = $(`[data-unit-delta="${b.id}"]`, editor);
      el.className =
        "inv-delta" +
        (u !== null && delta > 0
          ? " inv-up"
          : u !== null && delta < 0
            ? " inv-down"
            : "");
      el.textContent =
        u !== null && delta !== 0
          ? `${b.units} → ${u} (${delta > 0 ? "+" : "−"}${Math.abs(delta)})`
          : "";
    });
    allVariants(p).forEach((v) => {
      const dv = d.vars[v.id]!;
      const input = $(`[data-price="${v.id}"]`, editor);
      if (input)
        input.setAttribute(
          "aria-invalid",
          String(parsePositive(dv.price) === null),
        );
      const noteEl = $(`[data-note="${v.id}"]`, editor);
      if (!noteEl) return;
      const repl = d.added.find((a) => a.replaces === v.id);
      const units = parseUnits(d.units[v.id]) ?? v.units;
      let note = "";
      let tone = "";
      if (parsePositive(dv.price) === null)
        [note, tone] = [t("errPrice"), "error"];
      else if (repl) note = t("noteReplaced", { ml: num(repl.mlC) });
      else if (v.kind === "decant" && dv.status === "soldout")
        [note, tone] = [t("noteDecantSold"), "warn"];
      else if (boot.storeRequiresStock && v.kind === "decant" && effMl < v.mlC)
        [note, tone] = [t("noteInsufficient"), "warn"];
      else if (v.kind === "full_bottle" && dv.status === "soldout")
        [note, tone] = [t("noteBottleSold"), "warn"];
      else if (
        boot.storeRequiresStock &&
        v.kind === "full_bottle" &&
        units === 0
      )
        [note, tone] = [t("noteNoUnits"), "warn"];
      if (!repl && statusOf(v) === "off" && dv.status !== "off")
        note = [t("shownPending"), note].filter(Boolean).join(" ");
      noteEl.textContent = note;
      noteEl.className = "inv-pres-note" + (tone ? " inv-" + tone : "");
    });
    p.bottles.forEach((b) => {
      const el = $(`[data-unit-vis="${b.id}"]`, editor);
      if (!el) return;
      const status = d.vars[b.id]!.status;
      const units = parseUnits(d.units[b.id]) ?? b.units;
      el.textContent =
        status === "off"
          ? ""
          : status === "soldout"
            ? t("noteBottleSold")
            : boot.storeRequiresStock && units === 0
              ? t("noteNoUnits")
              : "";
    });
    const visVar = $("[data-bottle-vis]", editor);
    if (visVar) {
      const anyBottle =
        p.bottles.length > 0 || d.added.some((a) => a.kind === "full_bottle");
      const visible = p.bottles.some(
        (b) =>
          d.vars[b.id]!.status === "sale" &&
          (!boot.storeRequiresStock ||
            (parseUnits(d.units[b.id]) ?? b.units) > 0),
      );
      visVar.hidden = !anyBottle || visible;
    }
    updateAdded(p, d);
    updateAlt(d);
    const list = changes(p, d);
    const needsReason = stockChanges(list).length > 0;
    const reasonMissing = needsReason && !reasonValue(d);
    const reasonBlock = $("[data-reason-block]", editor);
    if (reasonBlock) {
      reasonBlock.hidden = !needsReason;
      $("#ed-reason", editor).setAttribute(
        "aria-invalid",
        String(d.showErrors && reasonMissing),
      );
      $("#ed-reason-error", editor).hidden = !(d.showErrors && reasonMissing);
      $$("[data-reason]", editor).forEach((b) =>
        b.setAttribute(
          "aria-pressed",
          String(d.reasonChip === b.dataset.reason),
        ),
      );
    }
    const bad = invalidFields(p, d);
    EDIT_TABS.forEach((k) => {
      const on = list.some((c) => c.tab === k) || bad.some((b) => b.tab === k);
      $(`[data-dot="${k}"]`, editor).hidden = !on;
      $(`[data-dot-sr="${k}"]`, editor).hidden = !on;
    });
    const pending = $("[data-pending]", editor);
    if (pending)
      pending.textContent = state.busy
        ? t("saving")
        : list.length
          ? list.length === 1
            ? t("pendingOne")
            : t("pending", { n: list.length })
          : "";
    const saveBtn = $<HTMLButtonElement>("[data-save]", editor);
    if (saveBtn) saveBtn.disabled = state.busy || !list.length;
    const discardBtn = $<HTMLButtonElement>("[data-discard]", editor);
    if (discardBtn)
      discardBtn.disabled =
        state.busy ||
        (!list.length && !bad.length && !d.reasonText && !d.reasonChip);
    const publishBtn = $<HTMLButtonElement>("[data-publish]", editor);
    if (publishBtn) publishBtn.disabled = state.busy;
  }
  function showInfoErrors(d: Draft) {
    const errs = d.showErrors ? infoErrors(d) : {};
    INFO_ORDER.forEach((k) => {
      const el = $(`[data-info="${k}"]`, editor);
      const errEl = $(`#err-info-${k}`, editor);
      if (!el || !errEl) return;
      el.setAttribute("aria-invalid", String(Boolean(errs[k])));
      errEl.hidden = !errs[k];
      errEl.textContent = errs[k] || "";
    });
  }
  function updateHead(d: Draft) {
    const head = headText(d);
    setText("[data-head-brand]", head.brand);
    setText("[data-head-name]", head.name);
    setText("[data-head-meta]", head.meta);
  }
  function updateDetails(d: Draft) {
    updateHead(d);
    showInfoErrors(d);
    const house = $<HTMLInputElement>("[data-house=name]", editor);
    if (house && d.houseEdit) {
      const name = d.houseEdit.name.trim();
      const message = !name
        ? t("errBrandName")
        : boot.brands.some(
              (b) => b.id !== d.houseEdit!.id && fold(b.name) === fold(name),
            )
          ? t("errBrandDup")
          : "";
      const show = d.showErrors && Boolean(message);
      house.setAttribute("aria-invalid", String(show));
      const error = $("#err-house-name", editor);
      error.hidden = !show;
      error.textContent = show ? message : "";
    }
  }
  function updateAdded(p: Product, d: Draft) {
    d.added.forEach((a) => {
      const input = $(`[data-price="${a.tmp}"]`, editor);
      const noteEl = $(`[data-note="${a.tmp}"]`, editor);
      if (!input || !noteEl) return;
      const invalid = parsePositive(a.price) === null;
      input.setAttribute("aria-invalid", String(invalid));
      noteEl.textContent = invalid ? t("errPrice") : addedNote(p, a);
      noteEl.className = "inv-pres-note" + (invalid ? " inv-error" : "");
    });
  }
  function updateAlt(d: Draft) {
    const sel = d.photos[d.photoSel];
    const altInput = $('[data-alt="es"]', editor);
    if (altInput && sel) {
      const missing = !sel.altEs.trim();
      altInput.setAttribute("aria-invalid", String(missing && d.showErrors));
      $("#alt-error", editor).hidden = !(missing && d.showErrors);
    }
  }
  function updateCreate(p: Product, d: Draft) {
    updateHead(d);
    showInfoErrors(d);
    const mlInput = $("#ed-ml", editor);
    if (mlInput) {
      const ml = parseMl(d.mlText);
      mlInput.setAttribute("aria-invalid", String(ml === null));
      $("#ed-ml-error", editor).hidden = ml !== null;
      setText("[data-init-ml]", num(ml ?? 0));
    }
    d.added.forEach((a) => {
      if (a.kind !== "full_bottle") return;
      const input = $(`[data-units="${a.tmp}"]`, editor);
      if (!input) return;
      const u = parseUnits(d.units[a.tmp]);
      input.setAttribute("aria-invalid", String(u === null));
      $(`#err-${a.tmp}`, editor).hidden = u !== null;
      setText(`[data-init-units="${a.tmp}"]`, String(u ?? 0));
    });
    updateAdded(p, d);
    updateAlt(d);
    const bad = d.showErrors ? createInvalid(d, Boolean(d.triedPublish)) : [];
    CREATE_TABS.forEach((k) => {
      const on = bad.some((b) => b.tab === k);
      $(`[data-dot="${k}"]`, editor).hidden = !on;
      $(`[data-dot-sr="${k}"]`, editor).hidden = !on;
    });
    const missing = [
      !d.added.length ? t("needPresShort") : "",
      !d.photos.length ? t("needPhotoShort") : "",
    ].filter(Boolean);
    const pending = $("[data-pending]", editor);
    if (pending)
      pending.textContent = state.busy
        ? t("saving")
        : missing.length
          ? t("publishNeeds", { list: missing.join(t("and")) })
          : t("readyToPublish");
    $$<HTMLButtonElement>("[data-create]", editor).forEach(
      (b) => (b.disabled = state.busy),
    );
  }
  function showCreateError(message: string) {
    const el = $("[data-create-error]", editor);
    if (!el) return;
    el.textContent = message || "";
    el.hidden = !message;
  }

  /* Apertura y cierre */
  function openEditor(
    id: string,
    { focus = true, keepTab = false, force = false } = {},
  ) {
    if (!force && !state.creating && state.selected === id && state.draft) {
      if (focus) $("#ed-name", editor).focus({ preventScroll: !isOverlay() });
      return;
    }
    if (
      !force &&
      (state.creating || (state.selected && state.selected !== id)) &&
      hasPending()
    ) {
      askLeave(id);
      return;
    }
    if (state.selected !== id)
      state.hiddenOpen = { decant: false, full_bottle: false };
    if ((state.selected !== id && !keepTab) || !EDIT_TABS.includes(state.edTab))
      state.edTab = "info";
    state.creating = false;
    state.newProduct = null;
    state.selected = id;
    state.draft = newDraft(byId.get(id)!);
    state.addForm = null;
    state.lib = null;
    state.photoError = "";
    state.photoStatus = "";
    editor.hidden = false;
    app.dataset.hasSelection = "";
    renderEditor();
    $$(".inv-row").forEach((c) =>
      c.setAttribute("aria-pressed", String(c.dataset.id === id)),
    );
    syncOverlay();
    updateUrl();
    if (focus) {
      editor.scrollTop = 0;
      if (!isOverlay())
        editor.scrollIntoView({
          block: "nearest",
          behavior: motionOk() ? "smooth" : "auto",
        });
      $("#ed-name", editor).focus({ preventScroll: !isOverlay() });
    }
  }
  function openCreate({ focus = true, force = false, tab = "info" } = {}) {
    if (!force && (state.selected || state.creating) && hasPending()) {
      askLeave(NEW_TARGET);
      return;
    }
    Object.assign(state, {
      creating: true,
      selected: null,
      newProduct: blankProduct(),
      draft: newCreateDraft(),
      edTab: tab,
      addForm: null,
      lib: null,
      photoError: "",
      photoStatus: "",
      hiddenOpen: { decant: false, full_bottle: false },
      pendingTarget: undefined,
    });
    editor.hidden = false;
    app.dataset.hasSelection = "";
    renderEditor();
    $$(".inv-row").forEach((c) => c.setAttribute("aria-pressed", "false"));
    syncOverlay();
    updateUrl();
    if (focus) {
      editor.scrollTop = 0;
      if (!isOverlay())
        editor.scrollIntoView({
          block: "nearest",
          behavior: motionOk() ? "smooth" : "auto",
        });
      $("#ed-name", editor).focus({ preventScroll: !isOverlay() });
    }
  }
  function closeEditor({ force = false } = {}) {
    if (!force && hasPending()) {
      askLeave(null);
      return;
    }
    const last = state.selected;
    Object.assign(state, {
      selected: null,
      creating: false,
      newProduct: null,
      draft: null,
      addForm: null,
      lib: null,
      photoError: "",
      photoStatus: "",
      pendingTarget: undefined,
    });
    restoreAccessibility();
    editor.hidden = true;
    editor.innerHTML = "";
    delete app.dataset.hasSelection;
    syncOverlay();
    $$(".inv-row").forEach((c) => c.setAttribute("aria-pressed", "false"));
    updateUrl();
    const row = last && $(`.inv-row[data-id="${last}"]`);
    if (row) row.focus();
  }
  function askLeave(target: string | null) {
    state.pendingTarget = target;
    const box = $("[data-leave]", editor);
    setText(
      "[data-leave-text]",
      t("leaveTitle", {
        name:
          (state.creating ? state.draft!.info!.name.trim() : cur().name) ||
          t("newProduct"),
      }),
    );
    box.hidden = false;
    if (isOverlay()) editor.scrollTop = 0;
    else box.scrollIntoView({ block: "nearest" });
    $("[data-leave-stay]", editor).focus();
  }
  function focusField(tab: string, sel: string) {
    if (state.edTab !== tab) setEdTab(tab);
    const el = $(sel, $(`#edpanel-${tab}`, editor));
    if (el) {
      el.focus();
      el.scrollIntoView({
        block: "center",
        behavior: motionOk() ? "smooth" : "auto",
      });
    }
  }
  const motionOk = () => document.documentElement.dataset.motion !== "reduce";

  /* Comunicación con el servidor */
  function serverMessage(error: unknown) {
    if (
      error instanceof ApiError &&
      lang === "es" &&
      error.body.message &&
      error.status !== 503
    )
      return error.body.message;
    return errorMessage(error, lang);
  }
  function setBusy(busy: boolean) {
    state.busy = busy;
    editor.setAttribute("aria-busy", String(busy));
    updateEditor();
  }
  function replaceProduct(sheet: Sheet) {
    const model = toModel(sheet);
    const index = products.findIndex((p) => p.id === model.id);
    if (index >= 0) products[index] = model;
    else {
      const at = products.findIndex(
        (p) =>
          p.brand.localeCompare(model.brand) > 0 ||
          (p.brand === model.brand && p.name.localeCompare(model.name) > 0),
      );
      products.splice(at < 0 ? products.length : at, 0, model);
    }
    byId = new Map(products.map((p) => [p.id, p]));
    return model;
  }
  async function reloadAll() {
    const [sheets, brands] = await Promise.all([
      api<Sheet[]>("/api/v1/admin/inventory/products"),
      api<BrandRow[]>("/api/v1/admin/brands"),
    ]);
    boot.brands = brands.data;
    products = sheets.data.map(toModel);
    byId = new Map(products.map((p) => [p.id, p]));
    renderFilters();
    renderList();
  }
  function detailsBody(d: Draft) {
    const i = d.info!;
    const isNew = i.brandId === "new";
    const pick = (key: Option) => {
      const allowed = new Set(activeOptions(key).map((row) => row.slug));
      return i[key].filter((slug) => allowed.has(slug));
    };
    return {
      name: i.name.trim(),
      brand_id: isNew ? null : i.brandId,
      new_brand: isNew
        ? { name: i.newBrandName.trim(), category_id: i.newBrandCat }
        : null,
      slug: i.slug.trim(),
      audience: i.aud,
      description_es: i.descEs.trim(),
      description_en: i.descEn.trim(),
      accords: pick("accords"),
      usages: pick("usages"),
      profiles: pick("profiles"),
      published: Boolean(d.published),
      archived: Boolean(d.archived),
      sold_out: Boolean(d.soldOut),
    };
  }
  function pageOf(id: string) {
    const index = filtered().findIndex((product) => product.id === id);
    if (index >= 0) state.page = Math.floor(index / PAGE_SIZE) + 1;
  }

  async function save() {
    const p = cur();
    const d = state.draft!;
    d.showErrors = true;
    const bad = invalidFields(p, d);
    if (bad.length) {
      const first = bad[0]!;
      if (first.photo !== undefined && first.photo !== d.photoSel) {
        d.photoSel = first.photo;
        renderPanel("photo");
      }
      if (first.sel.includes("slug")) {
        d.detailsOpen = true;
        $<HTMLDetailsElement>("[data-details]", editor).open = true;
      }
      updateEditor();
      showCreateError(first.msg || "");
      focusField(first.tab, first.sel);
      return false;
    }
    const list = changes(p, d);
    updateEditor();
    if (stockChanges(list).length && !reasonValue(d)) {
      focusField("stock", "#ed-reason");
      return false;
    }
    const stock: {
      decant?: Stock;
      bottles: (Stock & { variant_id: string })[];
    } = { bottles: [] };
    list.forEach((c) => {
      if (c.type === "ml")
        stock.decant = {
          amount: (c.after! / 100).toFixed(2),
          version: p.decantVersion,
        };
      if (c.type === "units") {
        const b = p.bottles.find((x) => x.id === c.id)!;
        stock.bottles.push({
          variant_id: b.id,
          amount: String(c.after),
          version: b.stockVersion,
        });
      }
    });
    const variants = allVariants(p)
      .map((v) => {
        const dv = d.vars[v.id]!;
        const price = parsePositive(dv.price)!;
        const change: Record<string, unknown> = {
          id: v.id,
          version: v.version,
        };
        if (price !== v.priceC) change.price = (price / 100).toFixed(2);
        if (dv.status !== statusOf(v)) change.status = dv.status;
        return change;
      })
      .filter((c) => Object.keys(c).length > 2);
    const house = houseChanged(d) ? d.houseEdit : null;
    const body = {
      operation_id: d.operation,
      product_version: p.version,
      details: list.some((c) => c.tab === "info") ? detailsBody(d) : null,
      house: house
        ? {
            id: house.id,
            version: house.version,
            name: house.name.trim(),
            category_id: house.cat,
            active: house.active,
          }
        : null,
      reason: reasonValue(d).slice(0, 300),
      stock,
      variants,
      new_variants: d.added.map((a) => ({
        kind: a.kind,
        volume_ml: (a.mlC / 100).toFixed(2),
        price: (parsePositive(a.price)! / 100).toFixed(2),
      })),
      images: list.some((c) => c.tab === "photo")
        ? d.photos.map((ph) => ({
            asset_id: ph.key,
            alt_es: ph.altEs.trim(),
            alt_en: ph.altEn.trim(),
          }))
        : null,
    };
    operationFor(d, body);
    showCreateError("");
    setBusy(true);
    try {
      const result = await api<Sheet>(
        `/api/v1/admin/inventory/products/${p.id}`,
        jsonRequest("PUT", body),
      );
      const wasArchived = p.archived;
      if (house || body.details?.new_brand)
        await reloadAll().catch(() => undefined);
      const model = replaceProduct(result.data);
      products.sort(
        (a, b) =>
          a.brand.localeCompare(b.brand) || a.name.localeCompare(b.name),
      );
      byId = new Map(products.map((x) => [x.id, x]));
      state.movements.forEach((movement) => {
        if (movement.product_id !== model.id) return;
        movement.product_name = model.name;
        movement.brand_name = model.brand;
      });
      for (const c of list)
        if (c.type === "ml" || c.type === "units") state.movesPage = 0;
      for (const a of d.added) configured[a.kind].add(a.mlC);
      if (model.archived && !wasArchived) state.stock = "archived";
      else if (wasArchived && !model.archived) state.stock = "draft";
      state.busy = false;
      editor.setAttribute("aria-busy", "false");
      toast(list.length === 1 ? t("savedOne") : t("saved", { n: list.length }));
      state.draft = newDraft(model);
      state.addForm = null;
      state.lib = null;
      state.photoError = "";
      state.photoStatus = "";
      renderEditor();
      renderFilters();
      pageOf(model.id);
      renderList();
      if (state.movesPage || state.movements.length) renderMoves();
      $("#ed-name", editor).focus({ preventScroll: true });
      return true;
    } catch (error) {
      state.busy = false;
      editor.setAttribute("aria-busy", "false");
      if (
        error instanceof ApiError &&
        error.status === 409 &&
        ["VERSION_CONFLICT", "OPERATION_CONFLICT"].includes(error.body.code)
      ) {
        await reloadAll().catch(() => undefined);
        if (byId.has(p.id)) openEditor(p.id, { force: true, keepTab: true });
        showCreateError(t("conflict"));
      } else {
        updateEditor();
        showCreateError(serverMessage(error));
      }
      return false;
    }
  }

  async function createProduct(publish: boolean) {
    const d = state.draft!;
    d.showErrors = true;
    d.triedPublish = publish;
    const bad = createInvalid(d, publish);
    if (bad.length) {
      const first = bad[0]!;
      if (first.tab === "info" && d.detailsOpen)
        $<HTMLDetailsElement>("[data-details]", editor).open = true;
      if (first.photo !== undefined && first.photo !== d.photoSel) {
        d.photoSel = first.photo;
        renderPanel("photo");
      }
      updateEditor();
      showCreateError(first.msg || "");
      focusField(first.tab, first.sel);
      return;
    }
    showCreateError("");
    const i = d.info!;
    const created = [
      ...d.added.filter((a) => a.kind === "decant"),
      ...d.added.filter((a) => a.kind === "full_bottle"),
    ];
    const body = {
      operation_id: d.operation,
      brand_id: i.brandId === "new" ? null : i.brandId,
      new_brand:
        i.brandId === "new"
          ? { name: i.newBrandName.trim(), category_id: i.newBrandCat }
          : null,
      name: i.name.trim(),
      slug: i.slug.trim(),
      audience: i.aud,
      description_es: i.descEs.trim(),
      description_en: i.descEn.trim(),
      accords: detailsBody(d).accords,
      usages: detailsBody(d).usages,
      profiles: detailsBody(d).profiles,
      variants: created.map((a) => ({
        kind: a.kind,
        volume_ml: (a.mlC / 100).toFixed(2),
        price: (parsePositive(a.price)! / 100).toFixed(2),
      })),
      decant_amount: created.some((a) => a.kind === "decant")
        ? ((parseMl(d.mlText) ?? 0) / 100).toFixed(2)
        : "0",
      bottles: created
        .map((a, index) => ({
          index,
          amount:
            a.kind === "full_bottle" ? (parseUnits(d.units[a.tmp]) ?? 0) : -1,
        }))
        .filter((b) => b.amount > 0),
      images: d.photos.map((ph) => ({
        asset_id: ph.key,
        alt_es: ph.altEs.trim(),
        alt_en: ph.altEn.trim(),
      })),
      publish,
    };
    operationFor(d, body);
    setBusy(true);
    try {
      const result = await api<Sheet>(
        "/api/v1/admin/inventory/products",
        jsonRequest("POST", body),
      );
      if (body.new_brand) {
        boot.brands.push({
          id: result.data.brand.id,
          name: result.data.brand.name,
          category_id: i.newBrandCat,
          active: true,
          version: 1,
        });
      }
      created.forEach((a) => configured[a.kind].add(a.mlC));
      const model = replaceProduct(result.data);
      state.busy = false;
      state.creating = false;
      state.newProduct = null;
      state.draft = null;
      toast(publish ? t("createdPublished") : t("createdDraft"));
      renderFilters();
      const pos = filtered().findIndex((x) => x.id === model.id);
      if (pos >= 0) state.page = Math.floor(pos / PAGE_SIZE) + 1;
      renderList();
      state.movesPage = 0;
      openEditor(model.id, { force: true });
    } catch (error) {
      state.busy = false;
      updateEditor();
      showCreateError(serverMessage(error));
    }
  }

  const canShow = (p: Product, d: Draft) =>
    d.photos.length > 0 &&
    (allVariants(p).some((v) => d.vars[v.id]!.status !== "off") ||
      d.added.length > 0);
  async function publishExisting() {
    const p = cur();
    const d = state.draft!;
    if (!canShow(p, d)) {
      const noPres = !(
        allVariants(p).some((v) => d.vars[v.id]!.status !== "off") ||
        d.added.length
      );
      showCreateError(t("needVisible"));
      focusField(
        noPres ? "pres" : "photo",
        noPres ? '[data-add-open="decant"]' : "[data-upload]",
      );
      return;
    }
    const previous = [d.published, d.archived];
    d.published = true;
    d.archived = false;
    if (await save()) toast(t("publishedToast"));
    else if (state.draft === d) {
      [d.published, d.archived] = previous;
      updateEditor();
    }
  }

  /* Presentaciones */
  function openAddForm(kind: Kind, replaces: string | null = null) {
    const d = state.draft!;
    const old = replaces
      ? allVariants(cur()).find((v) => v.id === replaces)
      : null;
    state.addForm = {
      kind,
      replaces,
      ml: "",
      price: old ? d.vars[old.id]!.price : "",
      error: "",
    };
    renderPanel("pres");
    $("[data-add-ml]", editor)?.focus();
  }
  let seq = 0;
  function confirmAdd() {
    const p = cur();
    const d = state.draft!;
    const f = state.addForm!;
    const mlC = parsePositive(f.ml);
    let error = "";
    let focusSel = "";
    if (mlC === null) [error, focusSel] = [t("errMeasure"), "[data-add-ml]"];
    else {
      const same = (f.kind === "decant" ? p.decants : p.bottles).find(
        (v) => v.mlC === mlC,
      );
      const hiddenSame =
        same &&
        d.vars[same.id]!.status === "off" &&
        !d.added.some((a) => a.replaces === same.id);
      if (hiddenSame)
        [error, focusSel] = [
          t("errDuplicateHidden", { ml: num(mlC) }),
          "[data-add-ml]",
        ];
      else if (same || d.added.some((a) => a.kind === f.kind && a.mlC === mlC))
        [error, focusSel] = [
          t("errDuplicate", { ml: num(mlC) }),
          "[data-add-ml]",
        ];
      else if (parsePositive(f.price) === null)
        [error, focusSel] = [t("errPrice"), "[data-add-price]"];
    }
    if (error) {
      f.error = error;
      renderPanel("pres");
      const el = $(focusSel, editor);
      el?.setAttribute("aria-invalid", "true");
      el?.focus();
      return;
    }
    const tmp = "n" + ++seq;
    const item: Added = {
      tmp,
      kind: f.kind,
      mlC: mlC!,
      price: (parsePositive(f.price)! / 100).toFixed(2),
      replaces: f.replaces,
      prevStatus: null,
    };
    if (f.replaces) {
      item.prevStatus = d.vars[f.replaces]!.status;
      d.vars[f.replaces]!.status = "off";
    }
    d.added.push(item);
    if (state.creating && item.kind === "full_bottle") d.units[tmp] = "0";
    state.addForm = null;
    renderPanel("pres");
    updateEditor();
    $(`[data-price="${tmp}"]`, editor)?.focus();
  }
  function removeAdded(tmp: string) {
    const d = state.draft!;
    const item = d.added.find((a) => a.tmp === tmp);
    if (!item) return;
    if (item.replaces) d.vars[item.replaces]!.status = item.prevStatus!;
    d.added = d.added.filter((a) => a.tmp !== tmp);
    delete d.units[tmp];
    renderPanel("pres");
    updateEditor();
    $(`[data-add-open="${item.kind}"]`, editor)?.focus();
  }

  /* Fotos: se suben a la biblioteca (el servidor las procesa) y se vinculan al guardar */
  function addPhoto(photo: Photo) {
    const d = state.draft!;
    if (d.photos.length >= MAX_PHOTOS) return photoFail(t("errMax"));
    d.photos.push(photo);
    d.photoSel = d.photos.length - 1;
    state.photoError = "";
    renderPanel("photo");
    updateEditor();
    $(`[data-photo-sel="${d.photoSel}"]`, editor)?.focus();
  }
  function replacePhoto(photo: Photo) {
    const d = state.draft!;
    const old = d.photos[d.photoSel]!;
    d.photos[d.photoSel] = {
      ...photo,
      altEs: old.altEs,
      altEn: old.altEn,
      isNew: true,
    };
    state.photoError = "";
    state.lib = null;
    renderPanel("photo");
    updateEditor();
    $(`[data-photo-sel="${d.photoSel}"]`, editor)?.focus();
  }
  function photoFail(message: string, mode = "add") {
    state.photoError = message;
    state.photoStatus = "";
    renderPanel("photo");
    $(
      mode === "replace" ? "[data-replace-upload]" : "[data-upload]",
      editor,
    )?.focus();
  }
  async function handleUpload(input: HTMLInputElement, mode: string) {
    const file = input.files?.[0];
    if (!file) return;
    if (!IMAGE_TYPES.includes(file.type)) return photoFail(t("errType"), mode);
    if (file.size > MAX_BYTES) return photoFail(t("errSize"), mode);
    if (mode === "add" && state.draft!.photos.length >= MAX_PHOTOS)
      return photoFail(t("errMax"), mode);
    state.photoError = "";
    state.photoStatus = t("uploading");
    renderPanel("photo");
    const draft = state.draft;
    const form = new FormData();
    form.set("name", altDefault().slice(0, 120) || file.name.slice(0, 120));
    form.set("file", file);
    try {
      const result = await api<AssetRow>("/api/v1/admin/media", {
        method: "POST",
        body: form,
        signal: AbortSignal.timeout(60000),
      });
      if (!state.draft || state.draft !== draft) return;
      const alt = altDefault();
      const photo: Photo = {
        key: result.data.id,
        src: result.data.url,
        altEs: alt,
        altEn: alt,
        isNew: true,
      };
      if (state.draft.photos.some((ph) => ph.key === photo.key))
        return photoFail(t("errInLib"), mode);
      state.photoStatus = t("uploaded");
      if (mode === "replace") replacePhoto(photo);
      else addPhoto(photo);
    } catch (error) {
      photoFail(serverMessage(error), mode);
    }
  }
  let libTimer: ReturnType<typeof setTimeout> | undefined;
  let libRequest = 0;
  async function loadLibrary(reset: boolean) {
    const lib = state.lib;
    if (!lib) return;
    const request = ++libRequest;
    if (reset) {
      lib.page = 1;
      lib.items = [];
    }
    lib.loading = true;
    const query = new URLSearchParams({
      page: String(lib.page),
      page_size: String(LIB_PAGE),
    });
    if (lib.q) query.set("q", lib.q);
    try {
      const result = await api<AssetRow[]>("/api/v1/admin/media?" + query);
      if (state.lib !== lib || request !== libRequest) return;
      lib.items = reset ? result.data : [...lib.items, ...result.data];
      lib.total = Number(
        (result as { meta?: { total?: number } }).meta?.total ??
          lib.items.length,
      );
    } catch (error) {
      state.photoError = serverMessage(error);
    }
    lib.loading = false;
    const grid = $("[data-lib-grid]", editor);
    if (!grid) return renderPanel("photo");
    const holder = document.createElement("div");
    holder.innerHTML = libraryHtml();
    grid.replaceWith($("[data-lib-grid]", holder));
    $("[data-lib-more]", editor)?.remove();
    const more = $("[data-lib-more]", holder);
    if (more) $(".inv-library", editor).append(more);
  }

  /* Reintentar el mismo contenido conserva la operación (idempotente); otro contenido usa una nueva. */
  function operationFor(d: Draft, body: { operation_id: string }) {
    const sent = JSON.stringify({ ...body, operation_id: "" });
    if (d.sent !== undefined && d.sent !== sent) d.operation = uuid();
    d.sent = sent;
    body.operation_id = d.operation;
  }

  /* Movimientos */
  let movesRequest = 0,
    movesLoading = false;
  async function loadMoves(reset = false) {
    if (movesLoading && !reset) return;
    const request = ++movesRequest;
    movesLoading = true;
    if (reset) {
      state.movesPage = 0;
      state.movements = [];
    }
    const next = state.movesPage + 1;
    try {
      const result = await api<MovementRow[]>(
        `/api/v1/admin/inventory/movements?page=${next}&page_size=48`,
      );
      if (request !== movesRequest) return;
      state.movements = [...state.movements, ...result.data];
      state.movesPage = next;
      state.movesTotal = Number(
        (result as { meta?: { total?: number } }).meta?.total ??
          state.movements.length,
      );
    } catch (error) {
      if (request !== movesRequest) return;
      $("#moves").innerHTML =
        `<p class="inv-empty">${esc(serverMessage(error))}</p>`;
      return;
    } finally {
      if (request === movesRequest) movesLoading = false;
    }
    renderMoves();
  }
  function renderMoves() {
    const list = state.movements.filter(
      (m) => !state.movesPid || m.product_id === state.movesPid,
    );
    // El servidor no filtra por perfume: se cargan más páginas hasta encontrar alguno o terminar.
    if (
      state.movesPid &&
      !list.length &&
      state.movesPage > 0 &&
      state.movements.length < state.movesTotal
    ) {
      void loadMoves();
      return;
    }
    const pill = $("#moves-filter");
    pill.hidden = !state.movesPid;
    if (state.movesPid)
      pill.innerHTML = `<span>${esc(t("movesOf", { name: byId.get(state.movesPid)?.name ?? "" }))}</span>${icon("close")}`;
    $("#moves-more").hidden = state.movements.length >= state.movesTotal;
    $("#moves").innerHTML = list.length
      ? `<table><thead><tr><th scope="col">${esc(t("colWhen"))}</th><th scope="col">${esc(t("colPerfume"))}</th><th scope="col">${esc(
          t("colPres"),
        )}</th><th scope="col">${esc(t("colChange"))}</th><th scope="col">${esc(t("colAfter"))}</th><th scope="col">${esc(
          t("colReason"),
        )}</th><th scope="col">${esc(t("colActor"))}</th></tr></thead><tbody>${list
          .map((m) => {
            const delta = cents(m.delta);
            const sign = delta > 0 ? "+" : delta < 0 ? "−" : "";
            const unit = m.kind === "decant" ? "ml" : t("units");
            const change =
              m.kind === "decant"
                ? `${sign}${num(Math.abs(delta))} ml`
                : `${sign}${Math.abs(delta / 100)} ${unit}`;
            const after =
              m.kind === "decant"
                ? `${num(cents(m.balance_after))} ml`
                : `${Number(m.balance_after)} ${unit}`;
            const pres =
              m.kind === "decant"
                ? t("reserve")
                : t("bottleN", { ml: num(cents(m.volume_ml ?? "0")) });
            const actor =
              m.actor_id === boot.adminId ? boot.username : t("actorAdmin");
            return `<tr><td data-col="when">${esc(dateFmt.format(new Date(m.created_at)))}</td><td data-col="perfume">${esc(
              m.product_name,
            )}<span class="inv-hint">${esc(m.brand_name)}</span></td><td data-col="pres">${esc(pres)}</td><td class="inv-num" data-col="change">${esc(
              change,
            )}</td><td class="inv-num" data-col="after">${esc(after)}</td><td data-col="reason">${esc(m.reason)}</td><td data-col="actor">${esc(
              actor,
            )}</td></tr>`;
          })
          .join("")}</tbody></table>`
      : `<p class="inv-empty">${esc(t("noMoves"))}</p>`;
  }
  function setTab(tab: string, focus?: boolean) {
    state.tab = tab;
    $("#panel-perfumes").hidden = tab !== "perfumes";
    $("#panel-moves").hidden = tab !== "moves";
    syncOverlay();
    $$(".inv-tabs [role=tab]").forEach((b) => {
      const on = b.dataset.tab === tab;
      b.setAttribute("aria-selected", String(on));
      b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    });
    if (tab === "moves" && state.movesPage === 0) loadMoves(true);
    updateUrl();
  }
  function updateUrl() {
    const url = new URL(location.href);
    if (state.selected) url.searchParams.set("selected", state.selected);
    else url.searchParams.delete("selected");
    if (state.creating) url.searchParams.set("new", "1");
    else url.searchParams.delete("new");
    const defaultTab = "info";
    if ((state.selected || state.creating) && state.edTab !== defaultTab)
      url.searchParams.set("edtab", state.edTab);
    else url.searchParams.delete("edtab");
    if (state.tab === "moves") url.searchParams.set("tab", "moves");
    else url.searchParams.delete("tab");
    history.replaceState(null, "", url);
  }

  function moveFocus(row: HTMLElement, key: string) {
    const rows = $$(".inv-row");
    const i = rows.indexOf(row);
    const top = rows[0]!.getBoundingClientRect().top;
    let cols = rows.findIndex(
      (c) => Math.abs(c.getBoundingClientRect().top - top) > 4,
    );
    if (cols <= 0) cols = rows.length;
    const target = (
      {
        ArrowRight: i + 1,
        ArrowLeft: i - 1,
        ArrowDown: i + cols,
        ArrowUp: i - cols,
        Home: 0,
        End: rows.length - 1,
      } as Record<string, number>
    )[key];
    if (target === undefined || target < 0 || target >= rows.length)
      return false;
    rows.forEach((c) => (c.tabIndex = -1));
    rows[target]!.tabIndex = 0;
    rows[target]!.focus();
    return true;
  }

  function onInfoInput(
    el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement,
  ) {
    const d = state.draft!;
    const i = d.info!;
    const key = el.dataset.info as keyof Info;
    (i as unknown as Record<string, unknown>)[key] = el.value;
    if (key === "slug") i.slugTouched = true;
    if (key === "brandId") {
      d.houseEdit = null;
      renderPanel("info");
      $(
        el.value === "new" ? "#info-newBrandName" : "#info-brandId",
        editor,
      ).focus();
    }
    if (["brandId", "newBrandName", "name"].includes(key) && !i.slugTouched) {
      i.slug = slugify(`${brandOf(i).name} ${i.name}`);
      const slug = $<HTMLInputElement>("#info-slug", editor);
      if (slug) slug.value = i.slug;
    }
    updateEditor();
  }

  function bindEditor() {
    editor.addEventListener("input", (e) => {
      const d = state.draft;
      const el = e.target as HTMLInputElement;
      if (!d) return;
      if (el.dataset.house === "name" && d.houseEdit) {
        d.houseEdit.name = el.value;
        updateEditor();
        return;
      }
      if (el.type === "checkbox" || el.dataset.house) return;
      if (el.dataset.info) return onInfoInput(el);
      if (el.id === "ed-ml") d.mlText = el.value;
      else if (el.dataset.units) d.units[el.dataset.units] = el.value;
      else if (el.id === "ed-reason") d.reasonText = el.value;
      else if (el.dataset.price) {
        const added = d.added.find((a) => a.tmp === el.dataset.price);
        if (added) added.price = el.value;
        else d.vars[el.dataset.price]!.price = el.value;
      } else if (el.dataset.alt) {
        const ph = d.photos[d.photoSel]!;
        if (el.dataset.alt === "es") ph.altEs = el.value;
        else ph.altEn = el.value;
      } else if ("addMl" in el.dataset) {
        state.addForm!.ml = el.value;
        setText(
          "[data-add-new]",
          newMeasureNote(state.addForm!.kind, el.value),
        );
        return;
      } else if ("addPrice" in el.dataset) {
        state.addForm!.price = el.value;
        return;
      } else if (el.id === "lib-q") {
        state.lib!.q = el.value.slice(0, 120);
        clearTimeout(libTimer);
        libTimer = setTimeout(() => loadLibrary(true), 250);
        return;
      }
      updateEditor();
    });
    editor.addEventListener("change", (e) => {
      const el = e.target as HTMLInputElement;
      const d = state.draft;
      if (!d) return;
      if (el.dataset.status) {
        d.vars[el.dataset.status]!.status = el.value;
        updateEditor();
      } else if (el.dataset.option && d.info) {
        const key = el.dataset.option as Option;
        d.info[key] = $$<HTMLInputElement>(
          `[data-option="${key}"]:checked`,
          editor,
        ).map((input) => input.value);
        updateEditor();
      } else if (el.dataset.house && d.houseEdit) {
        if (el.dataset.house === "active") d.houseEdit.active = el.checked;
        else if (el.dataset.house === "cat") {
          d.houseEdit.cat = el.value;
          const cls =
            boot.categories.find((c) => c.id === el.value)?.slug ?? "";
          const hint = $("[data-cat-hint]", editor);
          hint.textContent = cls
            ? t("categoryFromHouse", { cat: defLabel(boot.categories, cls) })
            : "";
        }
        updateEditor();
      } else if ("productSold" in el.dataset) {
        d.soldOut = el.checked;
        updateEditor();
      } else if ("upload" in el.dataset || "replaceUpload" in el.dataset) {
        handleUpload(
          el,
          "replaceUpload" in el.dataset ? "replace" : "add",
        ).finally(() => (el.value = ""));
      }
    });
    editor.addEventListener("click", (e) => {
      const d = state.draft;
      const b = (e.target as HTMLElement).closest("button");
      if (!b || !d || state.busy) return;
      const p = cur();
      const ds = b.dataset;
      if (ds.edtab) setEdTab(ds.edtab);
      else if (ds.lifecycle && boot.canWrite) {
        if (ds.lifecycle === "show") {
          if (!canShow(p, d)) {
            toast(t("needVisible"));
            return;
          }
          d.published = true;
          d.archived = false;
        } else if (ds.lifecycle === "restore") {
          d.published = false;
          d.archived = false;
        } else {
          d.published = false;
          d.archived = ds.lifecycle === "archive";
        }
        renderPanel("info");
        updateEditor();
        $("[data-visibility-title]", editor)?.focus();
      } else if ("editHouse" in ds && d.info) {
        const brand = boot.brands.find((b) => b.id === d.info!.brandId);
        if (!brand) return;
        d.houseEdit = {
          id: brand.id,
          version: brand.version,
          name: brand.name,
          cat: brand.category_id,
          active: brand.active,
        };
        renderPanel("info");
        updateEditor();
        $("[data-house=name]", editor)?.focus();
      } else if ("cancelHouse" in ds && d.info) {
        d.houseEdit = null;
        renderPanel("info");
        updateEditor();
        $("[data-edit-house]", editor)?.focus();
      } else if (ds.create) createProduct(ds.create === "publish");
      else if ("publish" in ds) publishExisting();
      else if ("closeCreate" in ds) closeEditor();
      else if (ds.gotoTab) {
        setEdTab(ds.gotoTab);
        $(`#edpanel-${ds.gotoTab}`, editor).focus();
      } else if (ds.stepMl) {
        const base = parseMl(d.mlText) ?? p.mlC ?? 0;
        d.mlText = plain(Math.max(0, base + Number(ds.stepMl)));
        $<HTMLInputElement>("#ed-ml", editor).value = d.mlText;
        updateEditor();
      } else if (ds.stepUnits) {
        const id = ds.for!;
        const base =
          parseUnits(d.units[id]) ??
          p.bottles.find((x) => x.id === id)?.units ??
          0;
        d.units[id] = String(Math.max(0, base + Number(ds.stepUnits)));
        $<HTMLInputElement>(`[data-units="${id}"]`, editor).value =
          d.units[id]!;
        updateEditor();
      } else if (ds.reason) {
        d.reasonChip = d.reasonChip === ds.reason ? "" : ds.reason;
        updateEditor();
      } else if ("seeMoves" in ds) {
        state.movesPid = p.id;
        setTab("moves", true);
        renderMoves();
      } else if (ds.gotoAdd) {
        setEdTab("pres");
        openAddForm(ds.gotoAdd as Kind);
      } else if (ds.addOpen) openAddForm(ds.addOpen as Kind);
      else if (ds.replace) openAddForm(ds.kind as Kind, ds.replace);
      else if (ds.hide) {
        const kind: Kind = p.decants.some((v) => v.id === ds.hide)
          ? "decant"
          : "full_bottle";
        d.vars[ds.hide]!.restore = d.vars[ds.hide]!.status;
        d.vars[ds.hide]!.status = "off";
        state.hiddenOpen[kind] = false;
        renderPanel("pres");
        updateEditor();
        $(`[data-hidden-group="${kind}"] summary`, editor)?.focus();
      } else if (ds.show) {
        const v = allVariants(p).find((x) => x.id === ds.show)!;
        const dv = d.vars[ds.show]!;
        dv.status = dv.restore || (v.soldOut ? "soldout" : "sale");
        delete dv.restore;
        renderPanel("pres");
        updateEditor();
        (
          $(`[data-hide="${ds.show}"]`, editor) ||
          $(`[data-price="${ds.show}"]`, editor)
        )?.focus();
      } else if ("addCancel" in ds) {
        const { kind, replaces } = state.addForm!;
        state.addForm = null;
        renderPanel("pres");
        $(
          replaces
            ? `[data-replace="${replaces}"]`
            : `[data-add-open="${kind}"]`,
          editor,
        )?.focus();
      } else if ("addConfirm" in ds) confirmAdd();
      else if (ds.removeNew) removeAdded(ds.removeNew);
      else if (ds.photoSel) {
        d.photoSel = Number(ds.photoSel);
        renderPanel("photo");
        updateEditor();
        $(`[data-photo-sel="${d.photoSel}"]`, editor)?.focus();
      } else if ("makeMain" in ds) {
        const [ph] = d.photos.splice(d.photoSel, 1);
        d.photos.unshift(ph!);
        d.photoSel = 0;
        renderPanel("photo");
        updateEditor();
        $('[data-photo-sel="0"]', editor)?.focus();
      } else if ("removePhoto" in ds) {
        d.photos.splice(d.photoSel, 1);
        d.photoSel = Math.max(0, Math.min(d.photoSel, d.photos.length - 1));
        state.photoError = "";
        state.photoStatus = "";
        if (state.lib?.mode === "replace") state.lib = null;
        renderPanel("photo");
        updateEditor();
        (
          $(`[data-photo-sel="${d.photoSel}"]`, editor) ||
          $("[data-upload]", editor)
        )?.focus();
      } else if (ds.libOpen !== undefined) {
        state.lib = {
          q: "",
          page: 1,
          items: [],
          total: 0,
          mode: ds.libOpen === "replace" ? "replace" : "add",
          loading: true,
        };
        renderPanel("photo");
        $("#lib-q", editor)?.focus();
        loadLibrary(true);
      } else if ("libClose" in ds) {
        const mode = state.lib!.mode;
        state.lib = null;
        renderPanel("photo");
        $(`[data-lib-open="${mode}"]`, editor)?.focus();
      } else if ("libMore" in ds) {
        const index = state.lib!.items.length;
        state.lib!.page += 1;
        loadLibrary(false).then(() =>
          $$("[data-lib-pick]", editor)[index]?.focus(),
        );
      } else if (ds.libPick) {
        const it = state.lib!.items.find((x) => x.id === ds.libPick)!;
        const mode = state.lib!.mode;
        if (d.photos.some((ph) => ph.key === it.id))
          return photoFail(t("errInLib"), mode);
        if (mode === "replace")
          return replacePhoto({
            key: it.id,
            src: it.url,
            altEs: "",
            altEn: "",
          });
        state.lib = null;
        const alt = altDefault();
        addPhoto({
          key: it.id,
          src: it.url,
          altEs: alt,
          altEn: alt,
          isNew: true,
        });
      } else if ("save" in ds) save();
      else if ("discard" in ds) {
        state.draft = newDraft(p);
        state.addForm = null;
        state.lib = null;
        state.photoError = "";
        state.photoStatus = "";
        renderEditor();
        $("#ed-name", editor).focus({ preventScroll: true });
      } else if ("close" in ds) closeEditor();
      else if ("leaveStay" in ds) {
        $("[data-leave]", editor).hidden = true;
        state.pendingTarget = undefined;
        $("#ed-name", editor).focus();
      } else if ("leaveDiscard" in ds) {
        const target = state.pendingTarget;
        if (target === NEW_TARGET) openCreate({ force: true });
        else if (target) openEditor(target, { force: true });
        else closeEditor({ force: true });
      }
    });
    editor.addEventListener(
      "toggle",
      (e) => {
        const target = e.target as HTMLDetailsElement;
        const group = target.closest?.<HTMLElement>("[data-hidden-group]");
        if (group)
          state.hiddenOpen[group.dataset.hiddenGroup as Kind] = target.open;
        if (target.matches?.("[data-details]") && state.draft)
          state.draft.detailsOpen = target.open;
      },
      true,
    );
    editor.addEventListener("keydown", (e) => {
      const target = e.target as HTMLElement;
      const tab = target.closest("[data-edtab]");
      if (tab && ["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) {
        e.preventDefault();
        const tabs = edTabs();
        const n = tabs.length;
        const i = tabs.indexOf(state.edTab);
        const next = (
          {
            ArrowLeft: (i + n - 1) % n,
            ArrowRight: (i + 1) % n,
            Home: 0,
            End: n - 1,
          } as Record<string, number>
        )[e.key]!;
        setEdTab(tabs[next]!, "tab");
        return;
      }
      if (
        e.key === "Enter" &&
        target.closest(".inv-add-form") &&
        target.tagName === "INPUT"
      ) {
        e.preventDefault();
        confirmAdd();
        return;
      }
      if (e.key !== "Escape") return;
      if (state.addForm && target.closest(".inv-add-form")) {
        e.preventDefault();
        $("[data-add-cancel]", editor).click();
      } else if (state.lib && target.closest(".inv-library")) {
        e.preventDefault();
        $("[data-lib-close]", editor).click();
      } else if (isOverlay()) {
        e.preventDefault();
        closeEditor();
      }
    });
  }

  function bind() {
    $("#filters").addEventListener("submit", (e) => e.preventDefault());
    let searchTimer: ReturnType<typeof setTimeout> | undefined;
    $<HTMLInputElement>("#f-q").addEventListener("input", (e) => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        state.q = (e.target as HTMLInputElement).value.slice(0, 120);
        state.page = 1;
        renderList();
      }, 150);
    });
    $("#filters").addEventListener("change", (e) => {
      const el = e.target as HTMLSelectElement;
      if (el.name === "q" || !(el.name in state)) return;
      (state as Record<string, unknown>)[el.name] = el.value;
      state.page = 1;
      renderFilters();
      renderList();
    });
    $("#f-toggle").addEventListener("click", () => toggleFilters());
    $("#new-product")?.addEventListener("click", () => openCreate());
    $("#f-clear").addEventListener("click", clearFilters);
    $("[data-clear]").addEventListener("click", clearFilters);
    $("#pager").addEventListener("click", (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>("[data-page]");
      if (!b) return;
      state.page = Number(b.dataset.page);
      renderList();
      $("#count").scrollIntoView({
        block: "start",
        behavior: motionOk() ? "smooth" : "auto",
      });
      $(".inv-row")?.focus({ preventScroll: true });
    });
    $("#rows").addEventListener("click", (e) => {
      const row = (e.target as HTMLElement).closest<HTMLElement>(".inv-row");
      if (row) openEditor(row.dataset.id!);
    });
    $("#rows").addEventListener("keydown", (e) => {
      const row = (e.target as HTMLElement).closest<HTMLElement>(".inv-row");
      if (row && moveFocus(row, e.key)) e.preventDefault();
    });
    $("#moves-filter").addEventListener("click", () => {
      state.movesPid = null;
      renderMoves();
      $("#tab-moves").focus();
    });
    $("#moves-more").addEventListener("click", () => loadMoves(false));
    bindEditor();
    $$(".inv-tabs [role=tab]").forEach((b) => {
      b.addEventListener("click", () => setTab(b.dataset.tab!));
      b.addEventListener("keydown", (e) => {
        if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) {
          e.preventDefault();
          setTab(state.tab === "perfumes" ? "moves" : "perfumes", true);
        }
      });
    });
    let resizeTimer: ReturnType<typeof setTimeout> | undefined;
    addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(
        () => (state.selected || state.creating) && syncOverlay(),
        100,
      );
    });
    addEventListener("beforeunload", (e) => {
      if (hasPending()) e.preventDefault();
    });
  }

  renderFilters();
  renderList();
  bind();
  setTab(state.tab, false);
  const selected = params.get("selected");
  if (selected && byId.has(selected)) {
    const index = filtered().findIndex((p) => p.id === selected);
    if (index >= 0) {
      state.page = Math.floor(index / PAGE_SIZE) + 1;
      renderList();
    }
    openEditor(selected, { focus: false, keepTab: true });
  } else if (params.get("new") === "1" && boot.canWrite) {
    openCreate({
      focus: false,
      tab: CREATE_TABS.includes(params.get("edtab") ?? "")
        ? params.get("edtab")!
        : "info",
    });
  }
}
