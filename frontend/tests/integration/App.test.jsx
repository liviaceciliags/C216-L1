import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import App from "../../src/App";

it("permite vários itens e limpa o formulário", async () => {
  const user = userEvent.setup();
  render(<App />);
  expect(screen.getByText("Nenhum item cadastrado.")).toBeInTheDocument();
  for (const name of ["Livro", "Caderno"]) {
    await user.type(screen.getByLabelText("Nome"), name);
    await user.click(screen.getByRole("button", { name: "Adicionar" }));
    expect(screen.getByLabelText("Nome")).toHaveValue("");
    expect(screen.getByLabelText("Descrição")).toHaveValue("");
  }
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
});

it("mostra erro sem criar item inválido", async () => {
  render(<App />);
  await userEvent
    .setup()
    .click(screen.getByRole("button", { name: "Adicionar" }));
  expect(screen.getByRole("alert")).toHaveTextContent("O nome é obrigatório.");
  expect(screen.queryAllByRole("listitem")).toHaveLength(0);
});
it("cadastra um item e o exibe na lista", async () => {
  const user = userEvent.setup();
  render(<App />);

  await user.type(screen.getByLabelText("Nome"), "Notebook");
  await user.type(screen.getByLabelText("Descrição"), "14 polegadas");
  await user.click(screen.getByRole("button", { name: "Adicionar" }));

  expect(screen.getByText("Notebook")).toBeInTheDocument();
  expect(screen.getByText("14 polegadas")).toBeInTheDocument();
  expect(screen.queryByText("Nenhum item cadastrado.")).not.toBeInTheDocument();
});
