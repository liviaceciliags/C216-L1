import { expect, test } from "@playwright/test";

test("carrega a interface e valida o nome vazio", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Gerenciador de Itens" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Adicionar" }).click();
  await expect(page.getByRole("alert")).toHaveText("O nome é obrigatório.");
  await expect(page.getByRole("listitem")).toHaveCount(0);
});

test("mantém múltiplos itens somente até recarregar", async ({ page }) => {
  await page.goto("/");
  for (const name of ["Livro", "Caderno"]) {
    await page.getByLabel("Nome", { exact: true }).fill(name);
    await page.getByRole("button", { name: "Adicionar" }).click();
    await expect(page.getByLabel("Nome", { exact: true })).toHaveValue("");
  }
  await expect(page.getByRole("listitem")).toHaveCount(2);
  await page.reload();
  await expect(page.getByText("Nenhum item cadastrado.")).toBeVisible();
});

test("funciona em tela pequena e rejeita nome longo", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.getByLabel("Nome", { exact: true }).fill("a".repeat(101));
  await page.getByRole("button", { name: "Adicionar" }).click();
  await expect(page.getByRole("alert")).toContainText("100 caracteres");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test("cadastra um item e o exibe na listagem", async ({ page }) => {
  await page.goto("/");

  await page.getByLabel("Nome").fill("Notebook");
  await page.getByLabel("Descrição").fill("14 polegadas");
  await page.getByRole("button", { name: "Adicionar" }).click();

  await expect(page.getByRole("listitem")).toContainText("Notebook");
  await expect(page.getByText("Nenhum item cadastrado.")).toBeHidden();
});
