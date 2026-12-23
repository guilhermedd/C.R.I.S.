import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { NumberInput } from "./inputs";

const BIG_STEP = 5;
const LIMIT = 99999;

// Barra de vida ou determinação. Sem "onMax", o máximo é fixo e o atual não passa dele.
// Aumentar ou diminuir o máximo não mexe no valor atual: assim, digitar um
// máximo em duas teclas ("2", "23") não derruba a vida no meio do caminho.
export default function Bar({
  label,
  color,
  current,
  max,
  onCurrent,
  onMax,
}: {
  label: string;
  color: string;
  current: number;
  max: number;
  onCurrent: (value: number) => void;
  onMax?: (value: number) => void;
}) {
  const width = max > 0 ? Math.min(100, Math.max(0, (current / max) * 100)) : 0;
  const change = (amount: number) => onCurrent(Math.min(max, Math.max(0, current + amount)));
  const inputWidth = Math.max(current, max) > 999 ? "w-14" : "w-10";

  const button = (amount: number, icon: ReactNode) => (
    <button
      type="button"
      onClick={() => change(amount)}
      disabled={amount < 0 ? current <= 0 : current >= max}
      aria-label={`${label} ${amount > 0 ? "+" : "−"}${Math.abs(amount)}`}
      className="cursor-pointer p-0.5 hover:text-purple-300 disabled:cursor-default disabled:opacity-40"
    >
      {icon}
    </button>
  );

  return (
    <div role="group" aria-label={label}>
      <h3 className="mb-1 font-display text-lg font-bold leading-none">{label}</h3>
      <div className="relative flex h-10 items-center justify-between overflow-hidden rounded-md bg-zinc-800 px-1 font-semibold">
        <div className={`absolute inset-y-0 left-0 transition-all ${color}`} style={{ width: `${width}%` }} />
        <div className="relative flex">
          {button(-BIG_STEP, <ChevronsLeft size={22} />)}
          {button(-1, <ChevronLeft size={22} />)}
        </div>
        <div className="relative flex items-center">
          <NumberInput label={`${label}: atual`} value={current} min={0} max={onMax ? LIMIT : max} onChange={onCurrent} className={`${inputWidth} border-transparent`} />
          /
          {onMax ? (
            <NumberInput label={`${label}: máximo`} value={max} min={0} max={LIMIT} onChange={onMax} className={`${inputWidth} border-transparent`} />
          ) : (
            <span className={`${inputWidth} text-center tabular-nums`}>{max}</span>
          )}
        </div>
        <div className="relative flex">
          {button(1, <ChevronRight size={22} />)}
          {button(BIG_STEP, <ChevronsRight size={22} />)}
        </div>
      </div>
    </div>
  );
}
