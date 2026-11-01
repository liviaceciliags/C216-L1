export function ItemList({ items }) {
  if (items.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-slate-600">
        Nenhum item cadastrado.
      </p>
    );
  }

  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li
          key={item.id}
          className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
        >
          <p className="break-words font-medium">{item.name}</p>
          {item.description && (
            <p className="whitespace-pre-wrap break-words text-sm text-slate-600">
              {item.description}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
