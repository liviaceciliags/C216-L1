import { useState } from "react";
import { ItemForm } from "./components/ItemForm";
import { ItemList } from "./components/ItemList";

export default function App() {
  const [items, setItems] = useState([]);

  // Na Prática 7, esta função passará a chamar a API (POST /items).
  function addItem({ name, description }) {
    setItems((current) => [
      ...current,
      { id: crypto.randomUUID(), name, description },
    ]);
  }

  return (
    <main className="mx-auto min-h-screen max-w-3xl space-y-8 p-5 sm:p-10 text-slate-900">
      <header className="space-y-3 border-b border-slate-200 pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-blue-700">
          C216 · Prática 6
        </p>
        <h1 className="text-3xl font-bold sm:text-4xl">Gerenciador de Itens</h1>
        <p className="text-slate-600">
          Organize suas ideias, um item de cada vez.
        </p>
        <p className="text-sm text-slate-500">
          Os itens ficam nesta sessão e são apagados ao atualizar a página.
        </p>
      </header>
      <section aria-label="Cadastro de item">
        <ItemForm onAdd={addItem} />
      </section>
      <section aria-labelledby="items-heading" className="space-y-3">
        <h2 id="items-heading" className="text-xl font-semibold">
          Itens cadastrados{" "}
          <span className="ml-2 rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-800">
            {items.length}
          </span>
        </h2>
        <ItemList items={items} />
      </section>
    </main>
  );
}
