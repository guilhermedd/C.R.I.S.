import { useState } from "react";
import type { FormEvent } from "react";
import { Trash2 } from "lucide-react";
import { LineInput } from "~/components/sheet/inputs";
import type { Op2Relationship } from "~/types/op2";

const GRADES = [
  { bonus: "", name: "Neutro" },
  { bonus: "1d6", name: "Afinidade" },
  { bonus: "1d8", name: "Vínculo" },
  { bonus: "1d12", name: "Devoção" },
];

// Laços com outros personagens: cada um ajuda em um teste por missão
export default function Relationships({
  value,
  onChange,
  readOnly,
}: {
  value: Op2Relationship[];
  onChange: (next: Op2Relationship[]) => void;
  readOnly: boolean;
}) {
  const [name, setName] = useState("");

  function add(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    onChange([
      ...value,
      { id: crypto.randomUUID(), name: name.trim(), grade: 1, bonus: "1d6", used: false },
    ]);
    setName("");
  }

  const change = (id: string, changes: Partial<Op2Relationship>) =>
    onChange(value.map((item) => (item.id === id ? { ...item, ...changes } : item)));

  return (
    <fieldset disabled={readOnly} className="space-y-4">
      <p className="text-sm text-white/60">
        Uma vez por missão, cada laço soma um dado em um teste se você descrever o sentimento. Em
        vez disso, no grau 2 ou 3, use uma ação para a pessoa recuperar 2d4 ou 2d6 de PD.
      </p>

      {!readOnly && (
        <form onSubmit={add} className="flex gap-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-label="Nome do novo relacionamento"
            placeholder="Com quem é o laço?"
            className="field min-w-0 flex-1"
          />
          <button type="submit" className="btn-outline">
            Adicionar laço
          </button>
        </form>
      )}

      {value.length === 0 && <p className="py-10 text-center font-bold">Nenhum relacionamento ainda</p>}
      <ul className="space-y-3">
        {value.map((item) => (
          <li key={item.id} className="space-y-3 rounded-md bg-zinc-900 p-4">
            <div className="flex items-end gap-3">
              <div className="min-w-0 flex-1">
                <LineInput label="Nome" required value={item.name} onChange={(next) => change(item.id, { name: next })} />
              </div>
              {!readOnly && (
                <button
                  type="button"
                  onClick={() => window.confirm(`Excluir "${item.name}"?`) && onChange(value.filter((r) => r.id !== item.id))}
                  aria-label={`Excluir ${item.name}`}
                  className="cursor-pointer text-white/60 hover:text-red-500"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-end gap-5 text-sm">
              <div role="group" aria-label={`Grau de ${item.name}`} className="flex flex-wrap gap-2">
                {GRADES.map(({ bonus, name: gradeName }, grade) => (
                  <button key={bonus} type="button" aria-pressed={item.grade === grade} onClick={() => change(item.id, { grade, bonus })} className="chip">
                    {gradeName}{bonus && ` +${bonus}`}
                  </button>
                ))}
              </div>
              <label className="flex cursor-pointer items-center gap-2">
                <input type="checkbox" checked={item.used} onChange={(e) => change(item.id, { used: e.target.checked })} className="accent-purple-500" />
                Usado nesta missão
              </label>
            </div>
          </li>
        ))}
      </ul>

      {value.some((item) => item.used) && !readOnly && (
        <button
          type="button"
          onClick={() => onChange(value.map((item) => ({ ...item, used: false })))}
          className="cursor-pointer text-sm text-purple-400 hover:text-purple-300"
        >
          Nova missão: liberar todos
        </button>
      )}
    </fieldset>
  );
}
