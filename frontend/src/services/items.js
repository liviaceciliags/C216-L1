export const API_URL = (
  import.meta.env.VITE_API_URL ?? "http://localhost:8000"
).replace(/\/$/, "");
async function request(url, options, fallback) {
  let response;
  try {
    response = await fetch(url, options);
  } catch {
    throw new Error("Não foi possível conectar à API.");
  }
  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error(fallback);
  }
  if (!response.ok)
    throw new Error(typeof data.detail === "string" ? data.detail : fallback);
  return data;
}
export async function listItems() {
  const items = [];
  for (let offset = 0; ; offset += 100) {
    const page = await request(
      `${API_URL}/items/?offset=${offset}&limit=100`,
      undefined,
      "Erro ao carregar os itens.",
    );
    items.push(...page);
    if (page.length < 100) return items;
  }
}
export function createItem({ name, description }) {
  return request(
    `${API_URL}/items/`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description: description || null }),
    },
    "Erro ao cadastrar o item.",
  );
}
