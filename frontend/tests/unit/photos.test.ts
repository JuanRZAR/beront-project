import { test, expect, spyOn } from "bun:test";
import { lightPhoto } from "../../src/shared/http/photos";
import { proxy } from "../../src/shared/http/proxy";

const name = "a".repeat(32);

test("la foto ligera solo se deriva de fotos del catálogo", () => {
  expect(lightPhoto(`/media/${name}.webp`)).toBe(`/media/${name}-800.webp`);
  for (const url of [
    `/media/${name}-800.webp`,
    "/media/otra.webp",
    `https://evil.example/media/${name}.webp`,
  ])
    expect(lightPhoto(url)).toBe(url);
});
test("el proxy entrega la foto ligera y conserva la revalidación", async () => {
  const fetch = spyOn(globalThis, "fetch").mockResolvedValue(
    new Response(null, {
      status: 304,
      headers: { ETag: '"foto"', "Cache-Control": "private, no-cache" },
    }),
  );
  try {
    const path = `${name}-800.webp`;
    const response = await proxy(
      new Request("http://localhost/media/" + path, {
        headers: { "If-None-Match": '"foto"' },
      }),
      path,
      true,
    );
    expect(response.status).toBe(304);
    expect(response.headers.get("Cache-Control")).toBe("private, no-cache");
    expect(response.headers.get("ETag")).toBe('"foto"');
    const [target, options] = fetch.mock.calls[0]!;
    expect(String(target)).toEndWith("/media/" + path);
    expect(new Headers(options!.headers).get("if-none-match")).toBe('"foto"');
    for (const wrong of [`${name}-400.webp`, `${name}-800-800.webp`])
      expect(
        (
          await proxy(
            new Request("http://localhost/media/" + wrong),
            wrong,
            true,
          )
        ).status,
      ).toBe(404);
  } finally {
    fetch.mockRestore();
  }
});
