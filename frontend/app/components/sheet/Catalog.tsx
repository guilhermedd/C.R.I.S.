import { useMemo, useRef, useState } from "react";
import { BookOpen, Check, Plus, Search, X } from "lucide-react";
import type { ChildValues } from "~/types/character";

export type CatalogEntry = { group: string; hint?: string; values: ChildValues & { name: string } };

// Compara sem diferenciar maiúsculas nem acentos
export const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

// Janela com itens prontos para adicionar à ficha com um clique
export default function Catalog({
  title,
  entries,
  owned,
  onAdd,
}: {
  title: string;
  entries: CatalogEntry[];
  owned: string[]; // nomes que a ficha já tem
  onAdd: (values: ChildValues) => Promise<boolean>;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  const groups = useMemo(() => [...new Set(entries.map((entry) => entry.group))], [entries]);
  const query = plain(search.trim());
  const found = entries.filter(
    (entry) => (!group || entry.group === group) && plain(entry.values.name).includes(query),
  );

  async function add(entry: CatalogEntry) {
    setBusy(entry.values.name);
    setFailed(!(await onAdd(entry.values)));
    setBusy(null);
  }

  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} className="btn-outline">
        <BookOpen size={16} aria-hidden="true" />
        {title}
      </button>

      <dialog
        ref={dialog}
        aria-label={title}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="m-auto h-[min(44rem,90dvh)] w-[min(42rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-zinc-700 bg-zinc-900 text-white backdrop:bg-black/75"
      >
        <div className="flex h-full flex-col">
          <header className="space-y-3 border-b border-zinc-800 p-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-2xl font-bold">{title}</h2>
              <button type="button" onClick={() => dialog.current?.close()} aria-label="Fechar" className="icon-btn">
                <X size={20} />
              </button>
            </div>
            <label className="field flex items-center gap-2">
              <Search size={16} aria-hidden="true" className="text-zinc-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar pelo nome"
                aria-label="Buscar pelo nome"
                className="min-w-0 flex-1 bg-transparent focus:outline-none"
              />
            </label>
            {groups.length > 1 && (
              <div className="flex flex-wrap gap-2">
                {["", ...groups].map((name) => (
                  <button key={name} type="button" aria-pressed={group === name} onClick={() => setGroup(name)} className="chip">
                    {name || "Tudo"}
                  </button>
                ))}
              </div>
            )}
            {failed && <p role="alert" className="text-sm text-red-400">Não foi possível adicionar. Tente novamente.</p>}
          </header>

          <ul className="min-h-0 flex-1 divide-y divide-zinc-800 overflow-y-auto px-4">
            {found.length === 0 && <li className="py-10 text-center text-zinc-400">Nada encontrado</li>}
            {found.map((entry) => {
              const { name } = entry.values;
              const count = owned.filter((item) => item === name).length;
              const details = String(entry.values.description || entry.values.special || "");
              return (
                <li key={`${entry.group}-${name}`} className="flex items-center gap-4 py-3">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg font-bold leading-tight">{name}</h3>
                    {entry.hint && <p className="text-sm text-purple-300">{entry.hint}</p>}
                    {details && <p className="text-sm text-zinc-400">{details}</p>}
                  </div>
                  {count > 0 && (
                    <span className="flex shrink-0 items-center gap-1 text-sm text-green-400">
                      <Check size={16} aria-hidden="true" />
                      {count === 1 ? "Na ficha" : `Na ficha ×${count}`}
                    </span>
                  )}
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={() => void add(entry)}
                    aria-label={`Adicionar ${name}`}
                    className="btn-primary shrink-0 px-3"
                  >
                    <Plus size={16} aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </dialog>
    </>
  );
}
