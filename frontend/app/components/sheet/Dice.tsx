import { useState } from "react";
import { Volume2, VolumeX, X } from "lucide-react";
import { isDiscarded, notation, rollOutcome, rollTotal } from "~/lib/dice";
import type { Roll } from "~/lib/dice";
import { DICE } from "~/types/op2";
import type { Die } from "~/types/op2";
import { isDiceMuted, setDiceMuted } from "~/lib/diceSound";
import DieShape from "~/components/op2/DieShape";
import { tableResult } from "~/lib/op2Tables";

export function D20Icon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    >
      <path d="M12 1.5 21 6.75v10.5L12 22.5 3 17.25V6.75Z" />
      <path d="M12 6.5 17.5 16h-11Z" />
      <path d="M12 1.5v5M3 6.75l9-.25 9 .25M3 6.75 6.5 16 3 17.25M21 6.75 17.5 16l3.5 1.25M6.5 16l5.5 6.5 5.5-6.5" />
    </svg>
  );
}

export function RollButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="block shrink-0 cursor-pointer text-white transition hover:text-purple-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
    >
      <D20Icon />
    </button>
  );
}

const isDie = (sides: number): sides is Die => (DICE as readonly number[]).includes(sides);

const signed = (value: number) => (value < 0 ? `− ${-value}` : `+ ${value}`);

function MuteButton() {
  const [muted, setMuted] = useState(isDiceMuted);

  return (
    <button
      type="button"
      onClick={() => {
        setDiceMuted(!muted);
        setMuted(!muted);
      }}
      aria-label={muted ? "Ligar som dos dados" : "Desligar som dos dados"}
      className="cursor-pointer text-white/60 hover:text-white"
    >
      {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
    </button>
  );
}

// Todos os dados, com o escolhido em destaque, o bônus e o resultado final.
// Clicar em um dado rola só ele de novo.
export function RollResult({
  roll,
  onClose,
  onReroll,
  onRerollLowest,
  nudge,
}: {
  roll: Roll | null;
  onClose: () => void;
  onReroll: (group: number, die: number) => void;
  onRerollLowest: () => void;
  nudge?: { left: number; onNudge: (group: number, die: number, amount: 1 | -1) => void }; // marcadores de Análise
}) {
  const diceCount = roll?.groups.reduce((sum, group) => sum + group.dice.length, 0) ?? 0;

  return (
    <div aria-live="polite" className="fixed bottom-20 right-4 z-50 max-w-[calc(100vw-2rem)] sm:bottom-6 sm:right-6">
      {roll && (
        <section
          aria-label="Resultado da rolagem"
          className="w-80 max-w-full space-y-3 rounded-xl border border-purple-500 bg-zinc-900 p-4 text-white shadow-2xl shadow-black"
        >
          <header className="flex items-center justify-between gap-3">
            <h2 className="min-w-0 flex-1 truncate font-bold">{roll.label}</h2>
            <MuteButton />
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar resultado"
              className="cursor-pointer text-white/60 hover:text-white"
            >
              <X size={18} />
            </button>
          </header>

          <div className="max-h-60 space-y-3 overflow-y-auto">
            {roll.groups.map((group, g) => (
              <div key={g} className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-white/60">{notation(group)}</span>
                {group.dice.map((die, i) => {
                  const discarded = isDiscarded(roll, g, i);
                  return (
                    <span key={i} className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onReroll(g, i)}
                      aria-label={`Rolar de novo o dado ${die}`}
                      title="Rolar este dado de novo"
                      className={`cursor-pointer rounded-md font-bold tabular-nums transition hover:brightness-125 focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                        discarded ? "text-zinc-500 opacity-50" : "text-purple-400"
                      }`}
                    >
                      {isDie(group.sides) ? (
                        <DieShape die={group.sides} text={die} className="h-11 w-11" />
                      ) : (
                        <span className="block min-w-9 rounded-sm border border-current px-2 py-1 text-white">{die}</span>
                      )}
                    </button>
                    {nudge && nudge.left > 0 && ([-1, 1] as const).map((amount) => (
                      <button
                        key={amount}
                        type="button"
                        disabled={die + amount < 1 || die + amount > group.sides}
                        onClick={() => nudge.onNudge(g, i, amount)}
                        aria-label={`${amount > 0 ? "Somar" : "Tirar"} 1 do dado ${die}`}
                        className="h-7 w-6 cursor-pointer rounded-sm bg-white/10 text-sm font-bold hover:bg-white/20 disabled:cursor-default disabled:opacity-30"
                      >
                        {amount > 0 ? "+" : "−"}
                      </button>
                    ))}
                    </span>
                  );
                })}
              </div>
            ))}
          </div>

          <OutcomeDetails roll={roll} />
          {roll.note && <p className="text-xs text-white/60">{roll.note}</p>}
          {nudge && nudge.left > 0 && (
            <p className="text-xs text-white/60">
              Análise: {nudge.left === 1 ? "1 marcador" : `${nudge.left} marcadores`} para mudar os dados.
            </p>
          )}

          {diceCount > 0 && (
            <button
              type="button"
              onClick={onRerollLowest}
              className="w-full cursor-pointer rounded-sm border border-purple-500 px-3 py-1.5 text-sm font-bold hover:bg-purple-500/20"
            >
              {diceCount === 1 ? "Rolar de novo" : "Rolar de novo o menor"}
            </button>
          )}
          {roll.rerolls.length > 0 && (
            <p className="text-xs text-white/60">
              Mudou: {roll.rerolls.map(({ from, to }) => `${from} → ${to}`).join(", ")}
            </p>
          )}

          <div className="flex items-end justify-between border-t border-white/20 pt-3">
            <span className="text-sm text-white/70">
              {roll.bonus !== 0 && `Bônus: ${signed(roll.bonus)}`}
            </span>
            <span>
              <span className="mr-2 text-sm text-white/70">Resultado</span>
              <strong className="font-display text-5xl leading-none tabular-nums">{rollTotal(roll)}</strong>
            </span>
          </div>
        </section>
      )}
    </div>
  );
}

// Desfecho de um teste de Ordem 2
export function OutcomeDetails({ roll }: { roll: Roll }) {
  const outcome = rollOutcome(roll);
  const found = tableResult(roll);
  if (found) {
    return (
      <p className="text-sm">
        <strong>{found.name}.</strong> {found.effect}
      </p>
    );
  }
  if (!outcome || !roll.check) return null;

  return (
    <div className="text-sm">
      <p className={`font-bold ${outcome.success ? "text-green-500" : "text-red-400"}`}>
        {outcome.label} (DT {roll.check.dc})
        {outcome.damage !== null && ` · Dano ${outcome.damage}`}
      </p>
      <p className="text-xs text-white/60">
        Alto {outcome.high} · Baixo {outcome.low}
        {roll.check.dread !== undefined && ` · Pavor ${roll.check.dread} tira os dados menores da soma`}
      </p>
    </div>
  );
}
