// El backend entrega cada foto también a 800 px de alto, sin pérdida.
const ORIGINAL = /^(\/media\/[a-f0-9]{32})\.webp$/;
export const lightPhoto = (url: string) => url.replace(ORIGINAL, "$1-800.webp");

// Pantallas en las que la foto ocupa más de 800 píxeles físicos de alto y necesita la original.
// Los límites parten del alto máximo medido en cada vista. El texto ampliado solo cambia el frasco
// central de Inicio, que entonces usa `homeLargeText`.
export const NEEDS_ORIGINAL = {
  homeSide: [
    "(min-resolution: 3.55dppx)",
    "(min-width: 1200px) and (min-resolution: 2.15dppx)",
  ].join(", "),
  home: [
    "(min-resolution: 3.05dppx)",
    "(min-width: 840px) and (min-resolution: 2.45dppx)",
    "(min-width: 1200px) and (min-resolution: 2.05dppx)",
  ].join(", "),
  homeLargeText: [
    "(min-resolution: 3.05dppx)",
    "(hover: hover) and (min-resolution: 2.8dppx)",
    "(min-width: 840px) and (min-resolution: 2.45dppx)",
    "(min-width: 1200px) and (min-resolution: 2.05dppx)",
    "(min-width: 1440px) and (min-resolution: 1.65dppx)",
  ].join(", "),
  cylinder: [
    "(min-height: 740px) and (min-resolution: 3.01dppx)",
    "(min-height: 880px) and (min-resolution: 2.01dppx)",
    "(min-width: 840px) and (min-resolution: 2.45dppx)",
    "(min-width: 840px) and (min-height: 755px) and (min-resolution: 2.01dppx)",
    "(min-width: 840px) and (min-height: 925px) and (min-resolution: 1.5dppx)",
    "(min-width: 840px) and (min-height: 1200px) and (min-resolution: 1.15dppx)",
  ].join(", "),
  scene: [
    "(min-width: 500px) and (min-resolution: 2.35dppx)",
    "(min-width: 1560px) and (min-resolution: 1.95dppx)",
  ].join(", "),
};
export const photoFor = (url: string, view: keyof typeof NEEDS_ORIGINAL) =>
  matchMedia(NEEDS_ORIGINAL[view]).matches ? url : lightPhoto(url);
