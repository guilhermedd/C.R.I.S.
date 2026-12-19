import { useState } from "react";
import { Volume2, VolumeX, X } from "lucide-react";
import { keptIndex, notation, rollTotal } from "~/lib/dice";
import type { Roll } from "~/lib/dice";
import { isDiceMuted, setDiceMuted } from "~/lib/diceSound";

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
}: {
  roll: Roll | null;
  onClose: () => void;
  onReroll: (group: number, die: number) => void;
  onRerollLowest: () => void;
}) {
  const diceCount = roll?.groups.reduce((sum, group) => sum + group.dice.length, 0) ?? 0;

  return (
    <div aria-live="polite" className="fixed bottom-6 right-6 z-50 max-w-[calc(100vw-3rem)]">
      {roll && (
        <section
          aria-label="Resultado da rolagem"
          className="w-80 max-w-full space-y-3 rounded-md border border-purple-500 bg-[#1a1a1a] p-4 text-white shadow-xl"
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
                  const kept = keptIndex(group);
                  const discarded = kept !== null && kept !== i;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => onReroll(g, i)}
                      aria-label={`Rolar de novo o dado ${die}`}
                      title="Rolar este dado de novo"
                      className={`min-w-9 cursor-pointer rounded-sm hover:border-white border px-2 py-1 text-center font-bold tabular-nums ${
                        discarded
                          ? "border-white/20 text-white/40"
                          : "border-purple-500 bg-purple-500/20"
                      }`}
                    >
                      {die}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          {roll.note && <p className="text-xs text-white/60">{roll.note}</p>}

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
              Rolado de novo: {roll.rerolls.map(({ from, to }) => `${from} → ${to}`).join(", ")}
            </p>
          )}

          <div className="flex items-end justify-between border-t border-white/20 pt-3">
            <span className="text-sm text-white/70">
              {roll.bonus !== 0 && `Bônus: ${signed(roll.bonus)}`}
            </span>
            <span>
              <span className="mr-2 text-sm text-white/70">Resultado</span>
              <strong className="text-3xl tabular-nums">{rollTotal(roll)}</strong>
            </span>
          </div>
        </section>
      )}
    </div>
  );
}
