import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { ChevronDown, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { deleteChild, getChildren, insertChild, updateChild } from "~/services/resources";
import type { ChildRow, ChildTable, ChildValues } from "~/types/character";
import Catalog, { plain } from "./Catalog";
import type { CatalogEntry } from "./Catalog";

export type Field = {
  key: string;
  label: string;
  type?: "text" | "textarea" | "number" | "select" | "checkbox";
  options?: { value: string; label: string }[];
  initial?: string | number | boolean;
  required?: boolean;
  placeholder?: string;
  step?: number;
};

type Props<T extends ChildTable> = {
  table: T;
  characterId: string;
  fields: Field[];
  addLabel: string;
  emptyText: string;
  validate?: (values: ChildValues) => string | null;
  onChanged?: () => void; // depois de adicionar, editar ou excluir
  readOnly?: boolean;
  fixed?: ChildValues; // valores gravados junto que não aparecem no formulário
  // Lista com busca e cartões que abrem e fecham; "children" vira só o corpo do cartão
  searchable?: { label: string };
  catalog?: { title: string; entries: CatalogEntry[] }; // itens prontos
  summary?: (rows: ChildRow<T>[]) => ReactNode; // mostrado acima da lista
  children: (row: ChildRow<T>) => ReactNode;
};

const inputStyle =
  "field";

// Lista de uma tabela filha do personagem, com adicionar, editar e excluir
export default function ChildList<T extends ChildTable>({
  table,
  characterId,
  fields,
  addLabel,
  emptyText,
  validate,
  onChanged,
  readOnly = false,
  fixed,
  searchable,
  catalog,
  summary,
  children,
}: Props<T>) {
  const [rows, setRows] = useState<ChildRow<T>[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<ChildRow<T> | "new" | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await getChildren(table, characterId);
        if (!cancelled) setRows(data);
      } catch (err) {
        console.error(`Erro ao carregar ${table}:`, err);
        if (!cancelled) setError("Não foi possível carregar a lista.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [table, characterId]);

  async function add(values: ChildValues) {
    const position = Math.max(0, ...rows.map((row) => row.position)) + 1;
    const created = await insertChild(table, { ...fixed, ...values, character_id: characterId, position });
    setRows((current) => [...current, created]);
  }

  async function addReady(values: ChildValues) {
    try {
      await add(values);
      onChanged?.();
      return true;
    } catch (err) {
      console.error(`Erro ao salvar em ${table}:`, err);
      return false;
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const values = Object.fromEntries(fields.map((field) => [field.key, readField(form, field)]));

    const invalid = values.name === "" ? "Preencha o nome." : validate?.(values);
    if (invalid) return setError(invalid);

    setSaving(true);
    setError(null);
    try {
      if (editing === "new") {
        await add(values);
      } else if (editing) {
        const updated = await updateChild(table, editing.id, values);
        setRows((current) => current.map((row) => (row.id === updated.id ? updated : row)));
      }
      setEditing(null);
      onChanged?.();
    } catch (err) {
      console.error(`Erro ao salvar em ${table}:`, err);
      setError("Não foi possível salvar. Tente novamente.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(row: ChildRow<T>) {
    if (!window.confirm(`Excluir "${row.name}"?`)) return;
    setError(null);
    try {
      await deleteChild(table, row.id);
      setRows((current) => current.filter((r) => r.id !== row.id));
      onChanged?.();
    } catch (err) {
      console.error(`Erro ao excluir de ${table}:`, err);
      setError("Não foi possível excluir. Tente novamente.");
    }
  }

  if (loading) return <p className="text-white/60">Carregando...</p>;

  const found = rows.filter((row) => plain(row.name).includes(plain(search.trim())));
  const ready = catalog && !readOnly && (
    <Catalog title={catalog.title} entries={catalog.entries} owned={rows.map((row) => row.name)} onAdd={addReady} />
  );

  return (
    <div className="space-y-4">
      {error && <p role="alert" className="text-red-400">{error}</p>}
      {summary?.(rows)}

      {editing ? (
        <form
          key={editing === "new" ? "new" : editing.id}
          onSubmit={handleSubmit}
          className="space-y-4 rounded-md bg-zinc-900 p-4"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {fields.map((field) => (
              <FormField
                key={field.key}
                field={field}
                value={editing === "new" ? field.initial : (editing as ChildValues)[field.key]}
              />
            ))}
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setError(null);
              }}
              className="btn-ghost"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-primary"
            >
              {saving ? "Salvando..." : "Salvar"}
            </button>
          </div>
        </form>
      ) : searchable ? (
        <>
          <div className="flex items-center gap-3">
            <label className="flex min-w-0 flex-1 items-center gap-2 border-b border-dashed border-white/40 focus-within:border-white">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={searchable.label}
                aria-label={searchable.label}
                className="min-w-0 flex-1 bg-transparent py-1 placeholder:text-white/50 focus:outline-none"
              />
              <Search size={16} aria-hidden="true" />
            </label>
            <button
              type="button"
              hidden={readOnly}
              onClick={() => setEditing("new")}
              aria-label={addLabel}
              title={addLabel}
              className="icon-btn border border-zinc-600"
            >
              <Plus size={20} />
            </button>
          </div>

          {ready}

          {found.length === 0 && !error && (
            <p className="py-12 text-center font-bold">
              {rows.length > 0 ? "Nada encontrado" : readOnly ? "Nada registrado" : emptyText}
            </p>
          )}
          <ul className="space-y-2">
            {found.map((row) => (
              <li key={row.id}>
                <details open className="group rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-display text-xl font-semibold [&::-webkit-details-marker]:hidden">
                    <span className="min-w-0 break-words">{row.name}</span>
                    <ChevronDown size={20} aria-hidden="true" className="shrink-0 transition group-open:rotate-180" />
                  </summary>
                  <div className="mt-1 space-y-3 border-t border-zinc-800 py-2">
                    {children(row)}
                    {!readOnly && (
                      <div className="flex justify-end gap-2 text-sm font-bold">
                        <button type="button" onClick={() => setEditing(row)} aria-label={`Editar ${row.name}`} className="btn-ghost">
                          Editar
                        </button>
                        <button type="button" onClick={() => void handleDelete(row)} aria-label={`Remover ${row.name}`} className="btn-ghost hover:text-red-400">
                          Remover
                        </button>
                      </div>
                    )}
                  </div>
                </details>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <div className="flex flex-wrap justify-end gap-2">
            {ready}
            <button
              type="button"
              hidden={readOnly}
              onClick={() => setEditing("new")}
              className="btn-outline"
            >
              {addLabel}
            </button>
          </div>

          {rows.length === 0 ? (
            !error && <p className="py-16 text-center text-lg font-bold">{readOnly ? "Nada registrado" : emptyText}</p>
          ) : (
            <ul className="space-y-3">
              {rows.map((row) => (
                <li key={row.id} className="flex gap-3 rounded-md bg-zinc-900 p-4">
                  <div className="min-w-0 flex-1">{children(row)}</div>
                  <div className={`shrink-0 gap-2 self-start text-white/60 ${readOnly ? "hidden" : "flex"}`}>
                    <button type="button" onClick={() => setEditing(row)} aria-label={`Editar ${row.name}`} className="cursor-pointer hover:text-white">
                      <Pencil size={16} />
                    </button>
                    <button type="button" onClick={() => void handleDelete(row)} aria-label={`Excluir ${row.name}`} className="cursor-pointer hover:text-red-500">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}


function readField(form: FormData, field: Field) {
  if (field.type === "checkbox") return form.get(field.key) !== null;
  const text = String(form.get(field.key) ?? "").trim();
  return field.type === "number" ? Number(text) : text;
}

function FormField({ field, value }: { field: Field; value: unknown }) {
  const { key, label, type = "text", options, required, placeholder, step = 1 } = field;

  if (type === "checkbox") {
    return (
      <label className="flex items-center gap-2 text-sm font-bold">
        <input type="checkbox" name={key} defaultChecked={Boolean(value)} className="accent-purple-500" />
        {label}
      </label>
    );
  }

  const text = value === null || value === undefined ? "" : String(value);

  return (
    <label className={`block space-y-1 ${type === "textarea" ? "sm:col-span-2" : ""}`}>
      <span className="text-sm font-bold">{label}</span>
      {type === "textarea" ? (
        <textarea name={key} rows={4} defaultValue={text} required={required} className={inputStyle} />
      ) : type === "select" ? (
        <select name={key} defaultValue={text} className={inputStyle}>
          {options?.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          type={type}
          name={key}
          step={type === "number" ? step : undefined}
          defaultValue={text}
          required={required || type === "number"}
          placeholder={placeholder}
          className={inputStyle}
        />
      )}
    </label>
  );
}
