import { afterEach, expect, it, vi } from "vitest";
import { createItem, listItems } from "../../src/services/items";

afterEach(() => vi.unstubAllGlobals());
it("envia descrição vazia como null", async () => {
  const fetch = vi
    .fn()
    .mockResolvedValue({ ok: true, json: async () => ({ id: 1 }) });
  vi.stubGlobal("fetch", fetch);
  await createItem({ name: "A", description: "" });
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({
    name: "A",
    description: null,
  });
});
it("usa fallback em erro de validação", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValue({ ok: false, json: async () => ({ detail: [] }) }),
  );
  await expect(createItem({ name: "A" })).rejects.toThrow("Erro ao cadastrar");
});
it("trata resposta não JSON", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: false,
      json: async () => {
        throw new Error();
      },
    }),
  );
  await expect(listItems()).rejects.toThrow("Erro ao carregar");
});
it("carrega além da primeira página", async () => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce({
      ok: true,
      json: async () => Array.from({ length: 100 }, (_, id) => ({ id })),
    })
    .mockResolvedValueOnce({ ok: true, json: async () => [{ id: 100 }] });
  vi.stubGlobal("fetch", fetch);
  expect(await listItems()).toHaveLength(101);
  expect(fetch.mock.calls[1][0]).toContain("offset=100");
});
