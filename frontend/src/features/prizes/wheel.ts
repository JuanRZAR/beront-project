import { api } from "../../shared/http/client";
import { ApiError } from "../../shared/http/errors";
import {
  CODE_PATTERN,
  fill,
  daily,
  normalizeCode,
  type Family,
  type Perfume,
} from "./reel";

interface Prize extends Perfume {
  description: string;
}
interface CodeResult {
  status: "unused" | "used" | "claimed";
  code: string;
  expires_on: string;
  prize?: Prize;
  spun_at?: string;
  claimed_at?: string | null;
  whatsapp_url?: string | null;
}

const root = document.querySelector<HTMLElement>("[data-prize]");
if (root) start(root);

function start(root: HTMLElement) {
  const locale = root.dataset.locale === "en" ? "en" : "es";
  const showcase: Perfume[] = JSON.parse(root.dataset.showcase ?? "[]");
  const labels: Record<string, string> = JSON.parse(
    root.dataset.labels ?? "{}",
  );
  const T: Record<string, string> = JSON.parse(root.dataset.messages ?? "{}");
  const $ = <E extends HTMLElement = HTMLElement>(selector: string) =>
    root.querySelector<E>(selector)!;
  const $$ = (selector: string) =>
    Array.from(root.querySelectorAll<HTMLElement>(selector));
  const fillText = (text: string, values: Record<string, string>) =>
    text.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");
  const day = (iso: string) =>
    new Date(iso.length === 10 ? iso + "T12:00:00" : iso).toLocaleDateString(
      locale === "es" ? "es-EC" : "en-US",
      { day: "numeric", month: "long", year: "numeric" },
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
  const familyLabel = (family: Family) => labels[family] ?? family;
  const reduced = () => {
    const motion = document.documentElement.dataset.motion;
    return (
      motion === "reduce" ||
      (motion !== "full" &&
        matchMedia("(prefers-reduced-motion: reduce)").matches)
    );
  };

  const track = $("[data-reel-track]");
  const reel = $("[data-reel]");
  const drift = $<HTMLButtonElement>("[data-reel-drift]");
  const announce = $("[data-announce]");
  const form = $<HTMLFormElement>("[data-code-form]");
  const input = $<HTMLInputElement>("#prize-code");
  const error = $("#prize-code-error");
  const validate = $<HTMLButtonElement>("[data-validate]");
  const revealBox = $<HTMLDialogElement>("[data-reveal]");
  let current: CodeResult | null = null;
  let winnerIndex = -1;
  let targetIndex = -1;
  let landing = 0;

  function say(text: string) {
    announce.textContent = "";
    setTimeout(() => (announce.textContent = text), 30);
  }
  function step(name: string) {
    for (const section of $$("[data-step]"))
      section.hidden = section.dataset.step !== name;
    root.dataset.state = name;
  }
  function idle() {
    const list = daily(showcase, 18);
    fill(track, [...list, ...list], familyLabel);
    track.style.transition = "none";
    track.style.transform = "";
    reel.classList.remove("is-spinning", "is-done");
    reel.classList.add("is-idle");
    winnerIndex = -1;
    targetIndex = -1;
    drift.hidden = reduced() || !list.length;
  }
  function setDrift(paused: boolean) {
    reel.classList.toggle("is-paused", paused);
    drift.dataset.paused = String(paused);
    drift.querySelector("[data-drift-label]")!.textContent = paused
      ? T.prizeResume!
      : T.prizePause!;
    drift.querySelector<HTMLElement>("[data-icon-pause]")!.hidden = paused;
    drift.querySelector<HTMLElement>("[data-icon-play]")!.hidden = !paused;
  }
  function strip(prize: Prize) {
    const list = daily(showcase, 64);
    while (list.length < 60) list.push(prize);
    const index = Math.min(54, list.length - 1);
    list[index] = prize;
    fill(track, list, familyLabel);
    reel.classList.remove("is-idle", "is-done");
    drift.hidden = true;
    return index;
  }
  // La posición se recalcula con la geometría actual: el ancho de las tarjetas depende del
  // contenedor y del tamaño de texto, que pueden cambiar durante el giro.
  function position(index: number) {
    const target = track.children[index] as HTMLElement;
    const width = reel.querySelector<HTMLElement>(".reel-window")!.clientWidth;
    return (
      width / 2 -
      (target.offsetLeft +
        target.offsetWidth / 2 +
        landing * target.offsetWidth)
    );
  }
  function aim(index: number) {
    landing = (Math.random() - 0.5) * 0.6;
    targetIndex = index;
    return position(index);
  }
  function settle(index: number) {
    winnerIndex = index;
    targetIndex = -1;
    track.style.transition = "none";
    track.style.transform = `translateX(${position(index)}px)`;
    reel.classList.remove("is-spinning");
    reel.classList.add("is-done");
    Array.from(track.children).forEach((card, position) =>
      card.classList.toggle("is-winner", position === index),
    );
  }
  const recentre = new ResizeObserver(() => {
    if (reel.classList.contains("is-spinning") && targetIndex >= 0)
      track.style.transform = `translateX(${position(targetIndex)}px)`;
    else if (reel.classList.contains("is-done") && winnerIndex >= 0) {
      track.style.transition = "none";
      track.style.transform = `translateX(${position(winnerIndex)}px)`;
    }
  });
  recentre.observe(reel);
  recentre.observe(track);

  function showError(message: string) {
    error.textContent = message;
    error.hidden = false;
    input.setAttribute("aria-invalid", "true");
    input.focus();
  }
  function clearError() {
    error.hidden = true;
    error.textContent = "";
    input.removeAttribute("aria-invalid");
  }
  function failure(cause: unknown) {
    if (!(cause instanceof ApiError)) return T.prizeFailed!;
    const code = cause.body.code;
    if (code === "PRIZE_CODE_NOT_FOUND") return T.prizeMissing!;
    if (code === "INVALID_PRIZE_CODE" || code === "VALIDATION_ERROR")
      return T.prizeFormat!;
    if (code === "RATE_LIMITED" || cause.status === 429)
      return T.prizeAttempts!;
    if (code === "PRIZE_UNAVAILABLE") return T.prizeUnavailable!;
    if (code === "PRIZE_CODE_UNAVAILABLE") return T.prizeTaken!;
    if (code === "PRIZE_CODE_EXPIRED") {
      const value = String(
        (cause.body.details as Array<{ value?: string }>)[0]?.value ?? "",
      );
      return fillText(T.prizeExpired!, { date: value ? day(value) : "" });
    }
    return T.prizeFailed!;
  }
  function busy(on: boolean) {
    validate.disabled = on;
    if (on) validate.setAttribute("aria-busy", "true");
    else validate.removeAttribute("aria-busy");
    $("[data-validate-label]").textContent = on
      ? T.prizeChecking!
      : T.prizeValidate!;
  }
  function claimLinks(record: CodeResult) {
    for (const link of $$("[data-claim]") as HTMLAnchorElement[]) {
      const url = /^https:\/\/wa\.me\//.test(record.whatsapp_url ?? "")
        ? record.whatsapp_url!
        : "";
      link.hidden = !url;
      if (url) link.href = url;
    }
    for (const note of $$("[data-claim-missing]"))
      note.hidden = Boolean(record.whatsapp_url);
  }
  function ready(record: CodeResult) {
    current = record;
    $("[data-ready-code]").textContent = record.code;
    $("[data-ready-expires]").textContent = day(record.expires_on);
    step("ready");
    $("[data-spin]").focus();
    say(T.prizeAnnounceValid!);
  }
  function result(record: CodeResult, fresh: boolean) {
    current = record;
    const prize = record.prize!;
    const photo = $<HTMLImageElement>("[data-result-photo]");
    photo.src = prize.image_url;
    photo.alt = prize.brand + " " + prize.name;
    const family = $("[data-result-family]");
    family.textContent = familyLabel(prize.family);
    family.dataset.family = prize.family;
    $("[data-result-brand]").textContent = prize.brand;
    $("[data-result-name]").textContent = prize.name;
    $("[data-result-meta]").textContent = fillText(T.prizeSpunOn!, {
      code: record.code,
      date: record.spun_at ? moment(record.spun_at) : "",
    });
    $<HTMLAnchorElement>("[data-result-link]").href =
      `/${locale}/products/${encodeURIComponent(prize.slug)}`;
    $("[data-used-note]").hidden = fresh;
    const claimed = record.status === "claimed";
    $("[data-claim-box]").hidden = claimed;
    $("[data-claimed]").hidden = !claimed;
    if (claimed && record.claimed_at)
      $("[data-claimed-text]").textContent = fillText(T.prizeClaimedOn!, {
        date: day(record.claimed_at),
      });
    claimLinks(record);
    step("result");
    $("[data-result-title]").focus({ preventScroll: true });
    $(".prize-stage").scrollIntoView({
      block: "start",
      behavior: reduced() ? "auto" : "smooth",
    });
    const values = { brand: prize.brand, name: prize.name };
    say(fillText(fresh ? T.prizeAnnounceWon! : T.prizeAnnounceUsed!, values));
  }
  function reveal(record: CodeResult) {
    const prize = record.prize!;
    const photo = $<HTMLImageElement>("[data-reveal-photo]");
    photo.src = prize.image_url;
    photo.alt = prize.brand + " " + prize.name;
    $("[data-reveal-brand]").textContent = prize.brand;
    $("[data-reveal-name]").textContent = prize.name;
    $("[data-reveal-family]").textContent = familyLabel(prize.family);
    $("[data-reveal-audience]").textContent =
      labels[prize.audience] ?? prize.audience;
    const description = $("[data-reveal-description]");
    description.textContent = prize.description || "";
    description.hidden = !prize.description;
    $("[data-reveal-code]").textContent = fillText(T.prizeSpunOn!, {
      code: record.code,
      date: record.spun_at ? moment(record.spun_at) : "",
    });
    $<HTMLAnchorElement>("[data-reveal-link]").href =
      `/${locale}/products/${encodeURIComponent(prize.slug)}`;
    revealBox.classList.toggle("is-instant", reduced());
    revealBox.showModal();
    $("[data-reveal-name]").focus();
  }

  async function check(value: string) {
    clearError();
    if (!value.trim()) return showError(T.prizeEmpty!);
    const code = normalizeCode(value);
    input.value = code;
    if (!CODE_PATTERN.test(code)) return showError(T.prizeFormat!);
    busy(true);
    try {
      const response = await api<CodeResult>("/api/v1/prize-wheel/check", {
        method: "POST",
        body: JSON.stringify({ code, locale }),
      });
      const record = response.data;
      if (record.status === "unused") ready(record);
      else {
        const index = strip(record.prize!);
        aim(index);
        settle(index);
        result(record, false);
      }
    } catch (cause) {
      showError(failure(cause));
    } finally {
      busy(false);
    }
  }
  async function spin() {
    if (!current) return;
    const spinButton = $<HTMLButtonElement>("[data-spin]");
    spinButton.disabled = true;
    let record: CodeResult;
    try {
      record = (
        await api<CodeResult>("/api/v1/prize-wheel/spin", {
          method: "POST",
          body: JSON.stringify({ code: current.code, locale }),
        })
      ).data;
    } catch (cause) {
      spinButton.disabled = false;
      reset();
      showError(failure(cause));
      return;
    }
    spinButton.disabled = false;
    step("spinning");
    $("[data-spinning]").focus({ preventScroll: true });
    say(T.prizeSpinning!);
    const index = strip(record.prize!);
    const x = aim(index);
    const quick = reduced();
    let done = false;
    const end = () => {
      if (done) return;
      done = true;
      track.removeEventListener("transitionend", ended);
      settle(index);
      const finish = () => {
        result(record, true);
        reveal(record);
      };
      if (quick) finish();
      else setTimeout(finish, 900);
    };
    const ended = (event: TransitionEvent) => {
      if (event.target === track && event.propertyName === "transform") end();
    };
    if (quick) return end();
    $(".prize-stage").scrollIntoView({ block: "start", behavior: "smooth" });
    track.style.transition = "none";
    track.style.transform = "translateX(0px)";
    void track.offsetWidth;
    reel.classList.add("is-spinning");
    track.style.transition = "";
    track.style.transform = `translateX(${x}px)`;
    track.addEventListener("transitionend", ended);
    setTimeout(end, 7600);
  }
  function reset() {
    current = null;
    idle();
    input.value = "";
    clearError();
    step("code");
    input.focus();
  }

  input.addEventListener("input", () => {
    if (!error.hidden) clearError();
  });
  input.addEventListener("blur", () => {
    const value = normalizeCode(input.value);
    if (/^RUL-/.test(value)) input.value = value;
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    void check(input.value);
  });
  $("[data-spin]").addEventListener("click", () => void spin());
  for (const button of $$("[data-reset]"))
    button.addEventListener("click", reset);
  for (const button of $$("[data-reveal-close]"))
    button.addEventListener("click", () => revealBox.close());
  revealBox.addEventListener("close", () => {
    if (!root.querySelector<HTMLElement>('[data-step="result"]')!.hidden)
      $("[data-result-title]").focus({ preventScroll: true });
  });
  drift.addEventListener("click", () =>
    setDrift(drift.dataset.paused !== "true"),
  );
  window.addEventListener("beront:a11y", () => {
    if (reel.classList.contains("is-idle"))
      drift.hidden = reduced() || !showcase.length;
  });
  idle();
  step("code");
}
