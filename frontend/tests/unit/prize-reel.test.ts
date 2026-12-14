import { describe, expect, test } from "bun:test";
import {
  CODE_PATTERN,
  daily,
  mix,
  normalizeCode,
  type Family,
  type Perfume,
} from "../../src/features/prizes/reel";

const perfume = (family: Family, index: number): Perfume => ({
  slug: `${family}-${index}`,
  brand: "Casa",
  name: `${family} ${index}`,
  family,
  audience: "unisex",
  image_url: "/media/" + "a".repeat(32) + ".webp",
});
const pool = [
  ...Array.from({ length: 37 }, (_, i) => perfume("arabic", i)),
  ...Array.from({ length: 57 }, (_, i) => perfume("designer", i)),
  ...Array.from({ length: 4 }, (_, i) => perfume("niche", i)),
];

describe("franja de la ruleta", () => {
  test("mezcla las tres familias por igual sin importar cuántos perfumes tenga cada una", () => {
    const strip = mix(pool, 63);
    expect(strip).toHaveLength(63);
    const counts = { arabic: 0, designer: 0, niche: 0 };
    for (const item of strip) counts[item.family] += 1;
    expect(counts).toEqual({ arabic: 21, designer: 21, niche: 21 });
  });

  test("no repite la misma familia en el cambio de bloque", () => {
    for (let round = 0; round < 50; round += 1) {
      const strip = mix(pool, 30);
      for (let index = 3; index < strip.length; index += 3)
        expect(strip[index]!.family).not.toBe(strip[index - 1]!.family);
    }
  });

  test("usa solo las familias disponibles y devuelve vacío sin perfumes", () => {
    const strip = mix(
      pool.filter((item) => item.family !== "niche"),
      10,
    );
    expect(new Set(strip.map((item) => item.family))).toEqual(
      new Set(["arabic", "designer"]),
    );
    expect(mix([], 10)).toEqual([]);
  });

  test("la franja del día es estable y muestra siempre las tres familias", () => {
    const strip = daily(pool, 64, 20800);
    expect(daily([...pool].reverse(), 64, 20800)).toEqual(strip);
    for (const count of [12, 18]) {
      const short = daily(pool, count, 20800);
      expect(short).toEqual(strip.slice(0, count));
      for (const family of ["arabic", "designer", "niche"] as const)
        expect(short.filter((item) => item.family === family)).toHaveLength(
          count / 3,
        );
    }
    for (const family of ["arabic", "designer", "niche"] as const)
      expect(
        daily(
          pool.filter((item) => item.family === family),
          1,
          20800,
        )[0],
      ).toBe(strip.find((item) => item.family === family)!);
    expect(daily(pool, 18, 20801)).not.toEqual(strip.slice(0, 18));
    expect(daily([], 12, 20800)).toEqual([]);
  });

  test("en pocos días se exhiben todos los perfumes", () => {
    const shown = new Set<string>();
    for (let day = 20800; day < 20810; day += 1)
      for (const item of daily(pool, 18, day)) shown.add(item.slug);
    expect(shown.size).toBe(pool.length);
  });

  test("normaliza el código escrito por el cliente", () => {
    expect(normalizeCode("rul7kq3m9tx")).toBe("RUL-7KQ3-M9TX");
    expect(normalizeCode(" 7kq3 m9tx ")).toBe("RUL-7KQ3-M9TX");
    expect(normalizeCode("rulx-ab2c")).toBe("RUL-RULX-AB2C");
    expect(normalizeCode("RUL-RULX-AB2C")).toBe("RUL-RULX-AB2C");
    expect(CODE_PATTERN.test(normalizeCode("RUL-12"))).toBe(false);
    expect(CODE_PATTERN.test("RUL-0OI1-AAAA")).toBe(false);
  });
});
