import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import App from "../../src/App";

afterEach(() => vi.unstubAllGlobals());
const json = (data, ok = true) => ({ ok, json: async () => data });
it("carrega itens da API", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue(json([{ id: 1, name: "Livro" }])),
  );
  render(<App />);
  expect(screen.getByRole("status")).toHaveTextContent("Carregando");
  expect(await screen.findByText("Livro")).toBeInTheDocument();
});
it("cadastra e limpa campos após sucesso", async () => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(json([]))
    .mockResolvedValueOnce(json({ id: 2, name: "Notebook" }));
  vi.stubGlobal("fetch", fetch);
  render(<App />);
  await screen.findByText("Nenhum item cadastrado.");
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Nome"), "Notebook");
  await user.click(screen.getByRole("button", { name: "Adicionar" }));
  expect(await screen.findByText("Notebook")).toBeInTheDocument();
  expect(screen.getByLabelText("Nome")).toHaveValue("");
  expect(fetch.mock.calls[1][1].method).toBe("POST");
});
it("mantém valores e mostra conflito", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValueOnce(json([]))
      .mockResolvedValueOnce(
        json({ detail: "Já existe um item com esse nome" }, false),
      ),
  );
  render(<App />);
  await screen.findByText("Nenhum item cadastrado.");
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Nome"), "Livro");
  await user.click(screen.getByRole("button", { name: "Adicionar" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Já existe");
  expect(screen.getByLabelText("Nome")).toHaveValue("Livro");
});
it("mostra erro de conexão", async () => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error()));
  render(<App />);
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Não foi possível conectar",
  );
});
it("desabilita botão durante cadastro", async () => {
  let finish;
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValueOnce(json([]))
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            finish = resolve;
          }),
      ),
  );
  render(<App />);
  await screen.findByText("Nenhum item cadastrado.");
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Nome"), "Livro");
  await user.click(screen.getByRole("button", { name: "Adicionar" }));
  expect(screen.getByRole("button", { name: "Salvando..." })).toBeDisabled();
  finish(json({ id: 1, name: "Livro" }));
  await waitFor(() =>
    expect(screen.getByRole("button", { name: "Adicionar" })).toBeEnabled(),
  );
});
