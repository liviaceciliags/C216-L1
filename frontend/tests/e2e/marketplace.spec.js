import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";

const password = "E2e-example-password-123";
const unique = () => randomUUID().slice(0, 8);

async function register(page, role) {
  const email = `${role}-${unique()}@example.com`;
  await page.goto("/register");
  await page.getByLabel("Nome completo").fill(`Pessoa ${role}`);
  await page.getByLabel("Quero participar como").selectOption(role);
  await page
    .getByLabel("Cidade", { exact: true })
    .fill("Santa Rita do Sapucaí");
  await page.getByLabel("UF", { exact: true }).selectOption("MG");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha").fill(password);
  await page.getByRole("button", { name: "Criar minha conta" }).click();
  await expect(page.getByRole("link", { name: "Meu perfil" })).toBeVisible();
  return email;
}

async function addProduct(page, name) {
  await page.goto("/products/new");
  await page.getByLabel("Nome do produto").fill(name);
  await page
    .getByLabel("Descrição", { exact: true })
    .fill("Produto fresco para teste completo da feira.");
  await page.getByLabel("Preço por unidade (R$)").fill("8.50");
  await page.getByLabel("Estoque disponível").fill("10");
  await page.getByLabel("Local de retirada").fill("Sítio de teste, km 2");
  await page.getByLabel("Disponibilizar entrega nesta cidade").check();
  await page.getByRole("button", { name: "Publicar produto" }).click();
  await expect(page).toHaveURL(/\/producer$/);
  const row = page.getByRole("article").filter({ hasText: name });
  await expect(row).toBeVisible();
  const link = await row
    .getByRole("link", { name, exact: true })
    .getAttribute("href");
  return link;
}

test("produtor cadastra, consulta, edita e exclui produto persistido", async ({
  page,
}) => {
  const name = `Tomate ${unique()}`;
  await register(page, "producer");
  await addProduct(page, name);
  await page.reload();
  const row = page.getByRole("article").filter({ hasText: name });
  await expect(row).toBeVisible();
  await row.getByRole("link", { name: "Editar", exact: true }).click();
  await page.getByLabel("Preço por unidade (R$)").fill("9.50");
  await page.getByRole("button", { name: "Salvar alterações" }).click();
  await expect(row).toContainText("9,50");
  await page.reload();
  await expect(row).toContainText("9,50");
  await row.getByRole("button", { name: `Excluir ${name}` }).click();
  await row.getByRole("button", { name: "Confirmar exclusão" }).click();
  await expect(row).toHaveCount(0);
  await page.reload();
  await expect(page.getByText(name, { exact: true })).toHaveCount(0);
});

test("compra, preparo e entrega completos com sessões separadas", async ({
  browser,
  baseURL,
}) => {
  const contexts = await Promise.all(
    [0, 1, 2].map(() => browser.newContext({ baseURL })),
  );
  const [producer, customer, courier] = await Promise.all(
    contexts.map((context) => context.newPage()),
  );
  try {
    const name = `Cenoura ${unique()}`;
    await register(producer, "producer");
    const productUrl = await addProduct(producer, name);
    await register(customer, "customer");
    await customer.goto(productUrl);
    await customer.getByLabel("Quantidade").fill("2");
    await customer.getByLabel("Receber em casa").check();
    await customer
      .getByLabel("Endereço de entrega")
      .fill("Rua de teste, 123, Centro");
    await customer.getByRole("button", { name: "Confirmar pedido" }).click();
    await expect(customer).toHaveURL(/\/orders$/);
    const customerOrder = customer
      .getByRole("article")
      .filter({ hasText: name });
    await expect(customerOrder).toContainText("17,00");
    await customer.reload();
    await expect(customerOrder).toContainText("Pedido recebido");
    await producer.goto("/orders");
    const producerOrder = producer
      .getByRole("article")
      .filter({ hasText: name });
    await producerOrder
      .getByRole("button", { name: "Confirmar", exact: true })
      .click();
    await expect(producerOrder).toContainText("Confirmado");
    await producerOrder
      .getByRole("button", { name: "Marcar como pronto" })
      .click();
    await expect(producerOrder).toContainText("Pronto");
    await register(courier, "courier");
    await courier.goto("/orders");
    await courier
      .getByRole("button", { name: "Disponíveis na região" })
      .click();
    await courier
      .getByRole("article")
      .filter({ hasText: name })
      .getByRole("button", { name: "Assumir entrega" })
      .click();
    await courier
      .getByRole("button", { name: "Minhas entregas", exact: true })
      .click();
    const courierOrder = courier.getByRole("article").filter({ hasText: name });
    await expect(courierOrder).toContainText("Em entrega");
    await courierOrder
      .getByRole("button", { name: "Concluir entrega" })
      .click();
    await expect(courierOrder).toContainText("Concluído");
    await customer.reload();
    await expect(customerOrder).toContainText("Concluído");
    await producer.goto("/producer");
    await expect(
      producer.getByRole("article").filter({ hasText: name }),
    ).toContainText("Estoque: 8");
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

test("catálogo funciona em celular sem rolagem horizontal", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Da terra à sua mesa. Simples assim." }),
  ).toBeVisible();
  await expect(
    page.getByRole("navigation", { name: "Navegação móvel" }),
  ).toBeVisible();
  const sizes = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    scroll: document.documentElement.scrollWidth,
  }));
  expect(sizes.scroll).toBeLessThanOrEqual(sizes.width);
});
