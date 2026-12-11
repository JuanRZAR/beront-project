import { api } from "../../shared/http/client";
import { ApiError } from "../../shared/http/errors";
import { toast } from "../../shared/components/toast";
import { FAMILIES, fill, mix, type Family, type Perfume } from "./reel";

type Status = "unused" | "used" | "claimed" | "expired";
interface PrizeSnapshot extends Perfume {
  product_id: string;
}
interface CodeRecord {
  id: string;
  code: string;
  note: string;
  size_ml: string;
  expires_on: string;
  created_at: string;
  spun_at: string | null;
  claimed_at: string | null;
  prize: PrizeSnapshot | null;
  odds: Record<Family, string> | null;
  counts: Record<Family, number> | null;
  status: Status;
}
interface Stats {
  unused: number;
  used: number;
  claimed: number;
  expired: number;
}
interface Odds {
  odds: Record<Family, string>;
  version: number;
  size_ml: string;
  counts: Record<Family, number>;
}

const root = document.querySelector<HTMLElement>("[data-prize-admin]");
if (root) start(root);

function start(root: HTMLElement) {
  const locale = root.dataset.locale === "en" ? "en" : "es";
  const T: Record<string, string> = JSON.parse(root.dataset.messages ?? "{}");
  const $ = <E extends HTMLElement = HTMLElement>(selector: string) =>
    root.querySelector<E>(selector)!;
  const $$ = <E extends HTMLElement = HTMLElement>(selector: string) =>
    Array.from(root.querySelectorAll<E>(selector));
  const fillText = (text: string, values: Record<string, string | number>) =>
    text.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));
  const familyName = (family: Family) =>
    ({
      arabic: T.familyArabic!,
      designer: T.familyDesigner!,
      niche: T.familyNiche!,
    })[family];
  const statusName = (status: Status) =>
    ({
      unused: T.prizeUnused!,
      used: T.prizeUsedStatus!,
      claimed: T.prizeClaimed!,
      expired: T.prizeExpiredStatus!,
    })[status];
  const day = (iso: string) =>
    new Date(iso.length === 10 ? iso + "T12:00:00" : iso).toLocaleDateString(
      locale === "es" ? "es-EC" : "en-US",
      { day: "numeric", month: "short", year: "numeric" },
    );
  const moment = (iso: string) =>
    new Date(iso).toLocaleString(locale === "es" ? "es-EC" : "en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "America/Guayaquil",
    });
  const size = (value: string) => String(Number(value));
  const percent = (value: string | number) =>
    String(Math.round(Number(value) * 100) / 100).replace(
      ".",
      locale === "es" ? "," : ".",
    ) + " %";
  const el = (
    tag: string,
    text?: string,
    attributes: Record<string, string> = {},
  ) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    for (const [key, value] of Object.entries(attributes))
      node.setAttribute(key, value);
    return node;
  };
  const failure = (cause: unknown) => {
    if (!(cause instanceof ApiError)) return T.requestFailed!;
    const known: Record<string, string | undefined> = {
      PRIZE_NOT_CLAIMABLE: T.prizeNotClaimable,
      PRIZE_CODE_NOT_FOUND: T.prizeCodeGone,
      NOT_FOUND: T.prizeCodeGone,
      DATA_CONFLICT: T.prizeCodeRetry,
      INVALID_PRIZE_SIZE: T.prizeSizeInvalid,
      INVALID_PRIZE_EXPIRY: T.prizeExpiryInvalid,
      INVALID_PRIZE_ODDS: T.prizeOddsField,
      PRIZE_ODDS_TOTAL: T.prizeOddsField,
      VALIDATION_ERROR: T.validation,
    };
    const message = known[String(cause.body.code ?? "")];
    if (message) return message;
    return cause.status === 409 ? T.conflict! : T.requestFailed!;
  };
  function icon(paths: string[]) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    for (const [key, value] of Object.entries({
      class: "icon",
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "1.4",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    }))
      svg.setAttribute(key, value);
    for (const d of paths) {
      const path = document.createElementNS(ns, "path");
      path.setAttribute("d", d);
      svg.append(path);
    }
    return svg;
  }
  const ICONS = {
    copy: ["M8 8h11v12H8Z", "M5 16V4h11"],
    check: ["m5 12.5 4.5 4.5L19 7.5"],
    whatsapp: [
      "M20 11.5a8 8 0 0 1-12 7L3 20l1.5-5a8 8 0 1 1 15.5-3.5Z",
      "M8 8c0 4 4 7 7 7l1-2-3-1-1 1-2-2 1-1-1-3-2 1Z",
    ],
  };
  async function copy(text: string, done: string) {
    try {
      await navigator.clipboard.writeText(text);
      toast(done);
    } catch {
      toast(T.requestFailed!);
    }
  }
  const messageFor = (record: CodeRecord) =>
    fillText(T.prizeMessage!, {
      code: record.code,
      date: day(record.expires_on),
    });

  // Pestañas con flechas, Inicio y Fin.
  const tabs = $$<HTMLButtonElement>("[role=tab]");
  function selectTab(name: string, focus: boolean) {
    for (const tab of tabs) {
      const active = tab.dataset.tab === name;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      if (active && focus) tab.focus();
    }
    for (const panel of $$("[role=tabpanel]"))
      panel.hidden = panel.dataset.panel !== name;
    if (name === "odds") void loadOdds();
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectTab(tab.dataset.tab!, false));
    tab.addEventListener("keydown", (event) => {
      const next = (
        {
          ArrowRight: index + 1,
          ArrowLeft: index - 1,
          Home: 0,
          End: tabs.length - 1,
        } as Record<string, number>
      )[event.key];
      if (next === undefined) return;
      event.preventDefault();
      selectTab(tabs[(next + tabs.length) % tabs.length]!.dataset.tab!, true);
    });
  });

  // Lista, resumen y detalle.
  let page = 1;
  const pageSize = 24;
  let selected: string | null = null;
  let searchTimer: ReturnType<typeof setTimeout> | undefined;
  const search = $<HTMLInputElement>("[data-search]");
  const filter = $<HTMLSelectElement>("[data-filter]");
  const loadError = $("[data-load-error]");
  function badge(status: Status) {
    return el("span", statusName(status), {
      class: "pw-badge",
      "data-status": status,
    });
  }
  function renderStats(stats: Stats) {
    $("[data-stats]").replaceChildren(
      ...(["unused", "used", "claimed", "expired"] as Status[]).map((key) => {
        const item = el("li", undefined, { "data-status": key });
        const label = {
          unused: T.prizeStatsUnused!,
          used: T.prizeStatsUsed!,
          claimed: T.prizeStatsClaimed!,
          expired: T.prizeStatsExpired!,
        }[key];
        item.append(el("strong", String(stats[key])), el("span", label));
        return item;
      }),
    );
  }
  // Cada carga ignora las respuestas de peticiones anteriores que lleguen más tarde.
  let listRequest = 0,
    detailRequest = 0,
    oddsRequest = 0;
  async function loadList() {
    const ticket = ++listRequest;
    for (const button of $$<HTMLButtonElement>("[data-page]"))
      button.disabled = true;
    const params = new URLSearchParams({
      page: String(page),
      page_size: String(pageSize),
    });
    if (search.value.trim()) params.set("q", search.value.trim().slice(0, 60));
    if (filter.value) params.set("status", filter.value);
    try {
      const result = await api<CodeRecord[]>(
        "/api/v1/admin/prize-wheel/codes?" + params,
      );
      if (ticket !== listRequest) return;
      if (loadError.dataset.source === "list") loadError.hidden = true;
      const meta = result.meta as unknown as { total: number; stats: Stats };
      renderStats(meta.stats);
      renderList(result.data, meta.total);
    } catch (cause) {
      if (ticket !== listRequest) return;
      loadError.textContent = failure(cause);
      loadError.dataset.source = "list";
      loadError.hidden = false;
      for (const button of $$<HTMLButtonElement>("[data-page]"))
        button.disabled = false;
    }
  }
  function renderList(rows: CodeRecord[], total: number) {
    $("[data-count]").textContent =
      total === 1 ? T.prizeCodeOne! : fillText(T.prizeCodeCount!, { n: total });
    const list = $("[data-list]");
    if (!rows.length)
      list.replaceChildren(el("li", T.prizeNoCodes, { class: "pw-empty" }));
    else
      list.replaceChildren(
        ...rows.map((record) => {
          const item = el("li");
          const button = el("button", undefined, {
            type: "button",
            "data-code": record.code,
          });
          if (record.id === selected)
            button.setAttribute("aria-current", "true");
          const head = el("span", undefined, { class: "pw-row-head" });
          head.append(
            el("strong", record.code, { class: "pw-mono" }),
            badge(record.status),
          );
          const line = el(
            "small",
            (record.note || T.prizeNoReference!) +
              " · " +
              size(record.size_ml) +
              " ml",
          );
          const prize = record.prize;
          const second = el(
            "small",
            prize
              ? prize.brand +
                  " " +
                  prize.name +
                  " · " +
                  familyName(prize.family)
              : record.status === "expired"
                ? fillText(T.prizeExpiredValue!, {
                    date: day(record.expires_on),
                  })
                : T.prizeNotSpun +
                  " · " +
                  fillText(T.prizeExpiresValue!, {
                    date: day(record.expires_on),
                  }),
            prize ? { class: "pw-row-prize" } : {},
          );
          button.append(head, line, second);
          button.addEventListener("click", () => {
            selected = record.id;
            for (const other of $$("[data-list] button"))
              other.removeAttribute("aria-current");
            button.setAttribute("aria-current", "true");
            void loadDetail(record.id, true);
          });
          item.append(button);
          return item;
        }),
      );
    const pages = Math.max(1, Math.ceil(total / pageSize));
    $("[data-pager]").hidden = pages <= 1;
    $("[data-page-label]").textContent = page + " / " + pages;
    $<HTMLButtonElement>('[data-page="-1"]').disabled = page <= 1;
    $<HTMLButtonElement>('[data-page="1"]').disabled = page >= pages;
  }
  for (const button of $$<HTMLButtonElement>("[data-page]"))
    button.addEventListener("click", () => {
      page += Number(button.dataset.page);
      void loadList();
    });
  search.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      page = 1;
      void loadList();
    }, 300);
  });
  filter.addEventListener("change", () => {
    page = 1;
    void loadList();
  });

  function fact(term: string, value: string) {
    const row = el("div");
    row.append(el("dt", term), el("dd", value));
    return row;
  }
  const line = (
    values: Record<Family, string | number>,
    formatter: (value: string | number) => string,
  ) =>
    FAMILIES.map(
      (family) => familyName(family) + " " + formatter(values[family]),
    ).join(" · ");
  let claiming: CodeRecord | null = null;
  async function loadDetail(id: string, focus: boolean) {
    const ticket = ++detailRequest;
    try {
      const record = (
        await api<CodeRecord>("/api/v1/admin/prize-wheel/codes/" + id)
      ).data;
      if (ticket !== detailRequest) return;
      if (loadError.dataset.source === "detail") loadError.hidden = true;
      renderDetail(record, focus);
    } catch (cause) {
      if (ticket !== detailRequest) return;
      loadError.textContent = failure(cause);
      loadError.dataset.source = "detail";
      loadError.hidden = false;
    }
  }
  function renderDetail(record: CodeRecord, focus: boolean) {
    const body = $("[data-detail-body]");
    $("[data-detail-empty]").hidden = true;
    body.hidden = false;
    $("[data-detail-title]").textContent = record.code;
    const top = el("div", undefined, { class: "pw-detail-top" });
    const copyButton = el("button", undefined, {
      type: "button",
      class: "commerce-button secondary pw-small",
    });
    copyButton.append(
      icon(ICONS.copy),
      document.createTextNode(T.prizeCopyCode!),
    );
    copyButton.addEventListener(
      "click",
      () => void copy(record.code, T.prizeCopied!),
    );
    top.append(badge(record.status), copyButton);
    const facts = el("dl", undefined, { class: "pw-facts" });
    facts.append(
      fact(
        T.prizeReference!.replace(/\s*\(.*\)$/, ""),
        record.note || T.prizeNoReference!,
      ),
      fact(
        T.prizeSize!,
        fillText(T.prizeSizeValue!, { size: size(record.size_ml) }),
      ),
      fact(T.prizeCreated!, moment(record.created_at)),
      fact(T.prizeExpires!, day(record.expires_on)),
    );
    const reward = el("section", undefined, {
      class: "pw-reward",
      "aria-labelledby": "pw-reward-title",
    });
    reward.append(el("h3", T.prizeReward, { id: "pw-reward-title" }));
    if (record.prize && record.odds && record.counts) {
      const prize = record.prize;
      const card = el("div", undefined, { class: "pw-prize" });
      const photo = el("img", undefined, {
        src: prize.image_url,
        alt: prize.brand + " " + prize.name,
        loading: "lazy",
      });
      const text = el("div");
      text.append(
        el("span", familyName(prize.family), {
          class: "pw-family",
          "data-family": prize.family,
        }),
        el("small", prize.brand),
        el("strong", prize.name),
        el("span", fillText(T.prizeSizeValue!, { size: size(record.size_ml) })),
      );
      card.append(photo, text);
      const spin = el("dl", undefined, { class: "pw-facts" });
      spin.append(
        fact(T.prizeSpunAt!, moment(record.spun_at!)),
        fact(T.prizeOddsAt!, line(record.odds, percent)),
        fact(T.prizeParticipants!, line(record.counts, String)),
      );
      reward.append(card, spin);
    } else
      reward.append(
        el(
          "p",
          record.status === "expired"
            ? T.prizeRewardExpired
            : T.prizeRewardNone,
          {
            class: "commerce-note",
          },
        ),
      );
    const history = el("section", undefined, {
      class: "pw-history",
      "aria-labelledby": "pw-history-title",
    });
    history.append(el("h3", T.prizeHistory, { id: "pw-history-title" }));
    const steps = el("ol");
    const entry = (when: string, text: string, value: string) => {
      const item = el("li");
      item.append(
        el("time", text === T.prizeHistoryExpired ? day(when) : moment(when), {
          datetime: value,
        }),
        el("span", text),
      );
      return item;
    };
    steps.append(
      entry(record.created_at, T.prizeHistoryCreated!, record.created_at),
    );
    if (record.prize && record.spun_at)
      steps.append(
        entry(
          record.spun_at,
          fillText(T.prizeHistorySpun!, {
            brand: record.prize.brand,
            name: record.prize.name,
          }),
          record.spun_at,
        ),
      );
    if (record.claimed_at)
      steps.append(
        entry(record.claimed_at, T.prizeHistoryClaimed!, record.claimed_at),
      );
    if (record.status === "expired")
      steps.append(
        entry(record.expires_on, T.prizeHistoryExpired!, record.expires_on),
      );
    history.append(steps);
    const actions = el("div", undefined, { class: "pw-actions" });
    if (record.status === "used") {
      const claim = el("button", undefined, {
        type: "button",
        class: "commerce-button full",
      });
      claim.append(
        icon(ICONS.check),
        document.createTextNode(T.prizeMarkClaimed!),
      );
      claim.addEventListener("click", () => openClaim(record));
      actions.append(claim);
    }
    if (record.status === "unused") {
      const message = el("button", undefined, {
        type: "button",
        class: "commerce-button secondary full",
      });
      message.append(
        icon(ICONS.whatsapp),
        document.createTextNode(T.prizeCopyMessage!),
      );
      message.addEventListener(
        "click",
        () => void copy(messageFor(record), T.prizeCopiedMessage!),
      );
      actions.append(message);
    }
    body.replaceChildren(
      top,
      facts,
      reward,
      history,
      ...(actions.childNodes.length ? [actions] : []),
    );
    if (focus) {
      const title = $("[data-detail-title]");
      title.focus({ preventScroll: true });
      if ($(".pw-browser").getBoundingClientRect().width < 832)
        title.scrollIntoView({ block: "start" });
    }
  }

  const dialog = $<HTMLDialogElement>("[data-claim-dialog]");
  const claimError = $("[data-claim-error]");
  function openClaim(record: CodeRecord) {
    claiming = record;
    const values = {
      size: size(record.size_ml),
      brand: record.prize!.brand,
      name: record.prize!.name,
      code: record.code,
    };
    $("[data-claim-text]").textContent = fillText(T.prizeClaimConfirm!, values);
    $("[data-claim-stock]").textContent = T.prizeClaimStock!;
    claimError.hidden = true;
    dialog.showModal();
  }
  for (const button of $$("[data-dialog-close]"))
    button.addEventListener("click", () => dialog.close());
  $("[data-claim-confirm]").addEventListener("click", async () => {
    if (!claiming) return;
    const confirm = $<HTMLButtonElement>("[data-claim-confirm]");
    confirm.disabled = true;
    try {
      const record = (
        await api<CodeRecord>(
          `/api/v1/admin/prize-wheel/codes/${claiming.id}/claim`,
          {
            method: "POST",
          },
        )
      ).data;
      dialog.close();
      toast(T.prizeClaimedToast!);
      await loadList();
      renderDetail(record, true);
    } catch (cause) {
      claimError.textContent = failure(cause);
      claimError.hidden = false;
      claimError.focus();
    } finally {
      confirm.disabled = false;
    }
  });

  // Generar códigos.
  const generateForm = $<HTMLFormElement>("[data-generate-form]");
  const noteInput = $<HTMLInputElement>("[data-note-input]");
  const expiresInput = $<HTMLInputElement>("[data-expires]");
  const generateError = $("[data-generate-error]");
  const isoPlus = (days: number) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
      .map((part, index) =>
        index ? String(part).padStart(2, "0") : String(part),
      )
      .join("-");
  };
  expiresInput.min = isoPlus(1);
  expiresInput.value = isoPlus(30);
  let lastGenerated: CodeRecord | null = null;
  generateForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    generateError.hidden = true;
    expiresInput.removeAttribute("aria-invalid");
    if (!expiresInput.value || expiresInput.value < isoPlus(1)) {
      generateError.textContent = T.prizeDateError!;
      generateError.hidden = false;
      expiresInput.setAttribute("aria-invalid", "true");
      expiresInput.focus();
      return;
    }
    const submit = generateForm.querySelector<HTMLButtonElement>(
      "button[type=submit]",
    )!;
    submit.disabled = true;
    try {
      const record = (
        await api<CodeRecord>("/api/v1/admin/prize-wheel/codes", {
          method: "POST",
          body: JSON.stringify({
            note: noteInput.value.trim(),
            size_ml: (generateForm.elements.namedItem("size") as RadioNodeList)
              .value,
            expires_on: expiresInput.value,
          }),
        })
      ).data;
      lastGenerated = record;
      $("[data-new-code-value]").textContent = record.code;
      $("[data-new-code-meta]").textContent = [
        record.note,
        fillText(T.prizeSizeValue!, { size: size(record.size_ml) }),
        fillText(T.prizeExpiresValue!, { date: day(record.expires_on) }),
      ]
        .filter(Boolean)
        .join(" · ");
      const box = $("[data-new-code]");
      box.hidden = false;
      box.focus();
      toast(T.prizeGeneratedToast!);
      noteInput.value = "";
      selected = record.id;
      page = 1;
      await loadList();
      renderDetail(record, false);
    } catch (cause) {
      generateError.textContent = failure(cause);
      generateError.hidden = false;
      generateError.focus();
    } finally {
      submit.disabled = false;
    }
  });
  for (const button of $$<HTMLButtonElement>("[data-copy]"))
    button.addEventListener("click", () => {
      if (!lastGenerated) return;
      if (button.dataset.copy === "code")
        void copy(lastGenerated.code, T.prizeCopied!);
      else void copy(messageFor(lastGenerated), T.prizeCopiedMessage!);
    });

  // Probabilidades.
  const oddsForm = $<HTMLFormElement>("[data-odds-form]");
  let odds: Odds | null = null;
  let draft: Record<Family, string> = { arabic: "", designer: "", niche: "" };
  let showcase: Perfume[] = [];
  const hundredths = (value: string) => {
    const text = value.trim().replace(",", ".");
    if (!/^\d{1,3}(\.\d{1,2})?$/.test(text)) return NaN;
    const [whole, rest = ""] = text.split(".");
    return Number(whole) * 100 + Number(rest.padEnd(2, "0"));
  };
  const poolSize = () =>
    (oddsForm.elements.namedItem("poolSize") as RadioNodeList).value;
  async function loadOdds() {
    const ticket = ++oddsRequest;
    try {
      const [current, sample] = await Promise.all([
        api<Odds>("/api/v1/admin/prize-wheel/odds?size_ml=" + poolSize()),
        showcase.length
          ? Promise.resolve({ data: showcase })
          : api<Perfume[]>("/api/v1/prize-wheel/showcase"),
      ]);
      if (ticket !== oddsRequest) return;
      showcase = sample.data;
      const firstLoad = !odds;
      odds = current.data;
      if (firstLoad) {
        draft = { ...odds.odds };
        for (const family of FAMILIES) {
          const input = root.querySelector<HTMLInputElement>(
            "#pw-odds-" + family,
          );
          if (input) input.value = String(Number(draft[family]));
        }
      }
      $("[data-odds-error]").hidden = true;
      renderOdds();
    } catch (cause) {
      if (ticket !== oddsRequest) return;
      const error = $("[data-odds-error]");
      error.textContent = failure(cause);
      error.hidden = false;
    }
  }
  function renderOdds() {
    if (!odds) return;
    const rows = $("[data-odds-rows]");
    if (!rows.children.length)
      for (const family of FAMILIES) {
        const row = el("div", undefined, {
          class: "pw-odds-row",
          "data-family": family,
        });
        const label = el("label", undefined, { for: "pw-odds-" + family });
        label.append(
          el("span", undefined, {
            class: "wheel-swatch wheel-" + family,
            "aria-hidden": "true",
          }),
          document.createTextNode(familyName(family)),
        );
        const field = el("div", undefined, { class: "pw-odds-input" });
        const input = el("input", undefined, {
          id: "pw-odds-" + family,
          name: family,
          type: "text",
          inputmode: "decimal",
          autocomplete: "off",
          maxlength: "6",
          "aria-describedby": "pw-odds-note-" + family,
        }) as HTMLInputElement;
        input.value = String(Number(draft[family]));
        input.addEventListener("input", () => {
          draft[family] = input.value;
          $("[data-odds-status]").textContent = "";
          refresh();
        });
        field.append(input, el("span", "%", { "aria-hidden": "true" }));
        row.append(
          label,
          field,
          el("small", "", {
            id: "pw-odds-note-" + family,
            "data-note": family,
          }),
        );
        rows.append(row);
      }
    refresh();
  }
  function total() {
    return FAMILIES.reduce((sum, family) => sum + hundredths(draft[family]), 0);
  }
  function refresh() {
    if (!odds) return;
    const sum = total();
    $("[data-sum-value]").textContent = Number.isNaN(sum)
      ? "—"
      : percent(sum / 100);
    $("[data-sum]").dataset.valid = String(sum === 10000);
    for (const family of FAMILIES) {
      const units = hundredths(draft[family]);
      const n = odds.counts[family];
      $(`[data-note="${family}"]`).textContent = !n
        ? T.prizeOddsNone!
        : fillText(T.prizeOddsPerPerfume!, {
            n,
            each: Number.isNaN(units)
              ? "—"
              : percent(Math.round(units / n) / 100),
          });
    }
    const shown = Number.isNaN(sum) || sum <= 0 ? odds.odds : draft;
    const bar = $("[data-odds-bar]");
    bar.replaceChildren(
      ...FAMILIES.filter((family) => hundredths(String(shown[family])) > 0).map(
        (family) => {
          const part = el("span", undefined, {
            class: "odds-part odds-" + family,
            title:
              familyName(family) +
              " " +
              percent(hundredths(String(shown[family])) / 100),
          });
          part.style.flexGrow = String(hundredths(String(shown[family])));
          return part;
        },
      ),
    );
    $("[data-wheel-legend]").replaceChildren(
      ...FAMILIES.map((family) => {
        const item = el("li", undefined, { "data-family": family });
        item.append(
          el("span", undefined, {
            class: "wheel-swatch wheel-" + family,
            "aria-hidden": "true",
          }),
          el("span", familyName(family), { class: "wheel-legend-name" }),
          el(
            "strong",
            Number.isNaN(hundredths(String(shown[family])))
              ? "—"
              : percent(hundredths(String(shown[family])) / 100),
          ),
          el("small", fillText(T.prizePerfumes!, { n: odds!.counts[family] })),
        );
        return item;
      }),
    );
    resample();
  }
  function resample() {
    fill($("[data-reel-track]"), mix(showcase, 9), familyName);
  }
  $("[data-resample]").addEventListener("click", resample);
  for (const radio of $$<HTMLInputElement>("input[name=poolSize]"))
    radio.addEventListener("change", () => void loadOdds());
  oddsForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!odds) return;
    const error = $("[data-odds-error]");
    error.hidden = true;
    for (const input of $$<HTMLInputElement>("[data-odds-rows] input"))
      input.removeAttribute("aria-invalid");
    const bad = FAMILIES.filter((family) => {
      const units = hundredths(draft[family]);
      return Number.isNaN(units) || units > 10000;
    });
    const sum = total();
    const message = bad.length
      ? T.prizeOddsField
      : sum <= 0
        ? T.prizeOddsZero
        : sum !== 10000
          ? fillText(T.prizeOddsTotal!, { sum: percent(sum / 100) })
          : "";
    if (message) {
      error.textContent = message;
      error.hidden = false;
      for (const family of bad.length ? bad : FAMILIES)
        $(`#pw-odds-${family}`).setAttribute("aria-invalid", "true");
      error.focus();
      return;
    }
    const submit = oddsForm.querySelector<HTMLButtonElement>(
      "button[type=submit]",
    );
    if (submit) submit.disabled = true;
    try {
      const saved = (
        await api<{ odds: Record<Family, string>; version: number }>(
          "/api/v1/admin/prize-wheel/odds",
          {
            method: "PUT",
            body: JSON.stringify({
              arabic: draft.arabic.trim().replace(",", "."),
              designer: draft.designer.trim().replace(",", "."),
              niche: draft.niche.trim().replace(",", "."),
              version: odds.version,
            }),
          },
        )
      ).data;
      odds = { ...odds, odds: saved.odds, version: saved.version };
      $("[data-odds-status]").textContent = T.prizeOddsSaved!;
      toast(T.prizeOddsSaved!);
    } catch (cause) {
      const conflict = cause instanceof ApiError && cause.status === 409;
      if (conflict) {
        odds = null;
        await loadOdds();
      }
      error.textContent = failure(cause);
      error.hidden = false;
      error.focus();
    } finally {
      if (submit) submit.disabled = false;
    }
  });

  void loadList();
}
