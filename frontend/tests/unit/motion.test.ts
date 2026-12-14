import { expect, test } from "bun:test";
import { join } from "node:path";
import { Glob } from "bun";

test("solo el panel de accesibilidad reduce las animaciones, no el dispositivo", async () => {
  const src = join(import.meta.dir, "../../src");
  const found: string[] = [];
  for await (const file of new Glob("**/*.{astro,css,ts}").scan(src))
    if (
      /prefers-reduced-motion|motion-(safe|reduce):/.test(
        await Bun.file(join(src, file)).text(),
      )
    )
      found.push(file);
  expect(found).toEqual([]);
});
