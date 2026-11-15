import { useEffect, useState } from "react";
import { ItemForm } from "./components/ItemForm";
import { ItemList } from "./components/ItemList";

import { createItem, listItems } from "./services/items";

export default function App() {
  const [items, setItems] = useState([]);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  useEffect(() => {
    let active = true;
    listItems()
      .then((data) => {
        if (active) setItems(data);
      })
      .catch((error) => {
        if (active) setLoadError(error.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  async function addItem(values) {
    const created = await createItem(values);
    setItems((current) => [...current, created]);
  }

  return (
    <main className="mx-auto min-h-screen max-w-3xl space-y-8 p-5 sm:p-10 text-slate-900">
      <header className="space-y-3 border-b border-slate-200 pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-blue-700">
          C216 · Prática 7
        </p>
        <h1 className="text-3xl font-bold sm:text-4xl">Gerenciador de Itens</h1>
        <p className="text-slate-600">
          Organize suas ideias, um item de cada vez.
        </p>
        <p className="text-sm text-slate-500">
          Seus itens são salvos no banco e permanecem após atualizar a página.
        </p>
      </header>
      <section aria-label="Cadastro de item">
        <ItemForm onAdd={addItem} disabled={loading} />
      </section>
      <section aria-labelledby="items-heading" className="space-y-3">
        <h2 id="items-heading" className="text-xl font-semibold">
          Itens cadastrados{" "}
          <span className="ml-2 rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-800">
            {items.length}
          </span>
        </h2>
        {loading ? (
          <p role="status">Carregando itens...</p>
        ) : loadError ? (
          <p role="alert">{loadError}</p>
        ) : (
          <ItemList items={items} />
        )}
      </section>
    </main>
  );
}
