import { expect, test } from "@playwright/test";

test("cadastra, persiste após recarregar e rejeita duplicata", async ({
  page,
}) => {
  const name = `Notebook-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Adicionar" })).toBeEnabled();
  await page.getByLabel("Nome", { exact: true }).fill(name);
  await page.getByRole("button", { name: "Adicionar" }).click();
  const item = page.getByRole("listitem").filter({ hasText: name });
  await expect(item).toBeVisible();
  await page.reload();
  await expect(item).toBeVisible();
  await page.getByLabel("Nome", { exact: true }).fill(name);
  await page.getByRole("button", { name: "Adicionar" }).click();
  await expect(page.getByRole("alert")).toHaveText(
    "Já existe um item com esse nome",
  );
  await expect(page.getByLabel("Nome", { exact: true })).toHaveValue(name);
});
