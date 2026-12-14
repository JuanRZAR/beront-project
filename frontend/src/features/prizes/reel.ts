import { lightPhoto } from "../../shared/http/photos";
export type Family = "arabic" | "designer" | "niche";
export interface Perfume {
  slug: string;
  brand: string;
  name: string;
  family: Family;
  audience: string;
  image_url: string;
}

export const FAMILIES: Family[] = ["arabic", "designer", "niche"];

function pick<T>(items: T[]) {
  return items[Math.floor(Math.random() * items.length)]!;
}

// La franja es de exhibición: bloques con un perfume de cada familia en orden aleatorio, así cada
// familia ocupa un tercio. El premio lo decide el backend y no depende de esta mezcla.
export function mix(pool: Perfume[], count: number) {
  const groups = FAMILIES.map((family) =>
    pool.filter((perfume) => perfume.family === family),
  ).filter((group) => group.length);
  const result: Perfume[] = [];
  while (result.length < count && groups.length) {
    const block = [...groups].sort(() => Math.random() - 0.5);
    const last = result[result.length - 1];
    if (last && block.length > 1 && block[0]!.includes(last))
      block.push(block.shift()!);
    for (const group of block) {
      if (result.length >= count) break;
      let perfume = pick(group);
      if (perfume === result[result.length - 1] && group.length > 1)
        perfume = pick(group);
      result.push(perfume);
    }
  }
  return result;
}

const DAILY_PER_FAMILY = 6;
const today = () =>
  Date.parse(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Guayaquil",
    }).format(),
  ) / 86_400_000;
function hash(text: string) {
  let value = 2166136261;
  for (const char of text)
    value = Math.imul(value ^ char.codePointAt(0)!, 16777619);
  return value >>> 0;
}

// Franja fija durante el día para que el navegador reutilice las fotos. Cada bloque lleva un
// perfume de cada familia y el comienzo avanza a diario, así todos se exhiben por turnos. Una
// franja corta es siempre el comienzo de una más larga del mismo día.
export function daily(pool: Perfume[], count: number, day = today()) {
  const groups = FAMILIES.map((family) =>
    pool
      .filter((perfume) => perfume.family === family)
      .sort((a, b) => hash(a.slug) - hash(b.slug)),
  ).filter((group) => group.length);
  const start = day * DAILY_PER_FAMILY;
  return Array.from({ length: groups.length ? count : 0 }, (_, index) => {
    const group = groups[(index + day) % groups.length]!;
    return group[(start + Math.floor(index / groups.length)) % group.length]!;
  });
}

export function card(perfume: Perfume, familyLabel: string) {
  const item = document.createElement("li");
  item.className = "reel-card";
  item.dataset.family = perfume.family;
  item.dataset.slug = perfume.slug;
  const photo = document.createElement("span");
  photo.className = "reel-photo";
  const image = document.createElement("img");
  image.src = lightPhoto(perfume.image_url);
  image.alt = "";
  image.decoding = "async";
  photo.append(image);
  const brand = document.createElement("span");
  brand.className = "reel-brand";
  brand.textContent = perfume.brand;
  const name = document.createElement("span");
  name.className = "reel-name";
  name.textContent = perfume.name;
  const family = document.createElement("span");
  family.className = "reel-family";
  family.textContent = familyLabel;
  item.append(photo, brand, name, family);
  return item;
}

export function fill(
  track: HTMLElement,
  perfumes: Perfume[],
  label: (family: Family) => string,
) {
  track.replaceChildren(
    ...perfumes.map((perfume) => card(perfume, label(perfume.family))),
  );
}

export function normalizeCode(value: string) {
  let raw = value.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (raw.length === 11 && raw.startsWith("RUL")) raw = raw.slice(3);
  if (raw.length !== 8) return value.trim().toUpperCase();
  return "RUL-" + raw.slice(0, 4) + "-" + raw.slice(4);
}

export const CODE_PATTERN = /^RUL-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/;
