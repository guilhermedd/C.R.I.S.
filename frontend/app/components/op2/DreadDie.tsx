import { Minus, Plus, X } from "lucide-react";
import { stepDie } from "~/lib/op2";
import type { Die } from "~/types/op2";
import DieShape from "./DieShape";

const FIRST_DREAD: Die = 6; // o pavor começa em d6

// Dado de pavor: adiciona em d6, sobe ou desce de d4 a d12, ou tira
export default function DreadDie({ value, onChange }: { value: Die | null; onChange: (die: Die | null) => void }) {
  if (!value) {
    return (
      <button
        type="button"
        onClick={() => onChange(FIRST_DREAD)}
        className="inline-flex items-center gap-2 rounded-lg border border-dashed border-red-500/60 py-1.5 pl-2 pr-4 text-sm font-semibold transition hover:border-red-500 hover:bg-red-500/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        <DieShape die={FIRST_DREAD} text={FIRST_DREAD} className="h-9 w-9 text-red-500" />
        Adicionar pavor
      </button>
    );
  }

  const button = "icon-btn p-2 not-disabled:hover:bg-red-500/25";
  return (
    <div role="group" aria-label={`Dado de pavor: d${value}`} className="inline-flex items-center gap-1 rounded-lg border border-red-500 bg-red-500/15 p-1">
      <button type="button" disabled={value === 4} onClick={() => onChange(stepDie(value, -1))} aria-label="Diminuir o dado de pavor" title="Diminuir" className={button}>
        <Minus size={18} />
      </button>
      <DieShape die={value} text={value} className="h-12 w-12 text-red-500" />
      <button type="button" disabled={value >= 12} onClick={() => onChange(stepDie(value, 1))} aria-label="Aumentar o dado de pavor" title="Aumentar" className={button}>
        <Plus size={18} />
      </button>
      <button type="button" onClick={() => onChange(null)} aria-label="Tirar o dado de pavor" title="Tirar" className={`${button} ml-1 text-zinc-400`}>
        <X size={18} />
      </button>
    </div>
  );
}
