import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { ItemList } from "../../src/components/ItemList";

it("apresenta estado vazio", () => {
  render(<ItemList items={[]} />);
  expect(screen.getByText("Nenhum item cadastrado.")).toBeInTheDocument();
});

it("mostra nome e descrição como texto", () => {
  render(
    <ItemList
      items={[{ id: "1", name: "Livro", description: "<b>Descrição</b>" }]}
    />,
  );
  expect(screen.getByRole("listitem")).toHaveTextContent("Livro");
  expect(screen.getByText("<b>Descrição</b>")).toBeInTheDocument();
});
