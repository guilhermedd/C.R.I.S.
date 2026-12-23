import { useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { Dices, Minus, Plus, X } from "lucide-react";
import { NumberInput } from "~/components/sheet/inputs";
import { rollExpression } from "~/lib/dice";
import { currentDie, FEAR, MAX_EXTRA_DICE, stepDie } from "~/lib/op2";
import type { Extra, Fear } from "~/lib/op2";
import { ATTRIBUTE_KEYS, OP2_ATTRIBUTES } from "~/types/op2";
import type { Die, Op2Attribute, Op2Data, Op2Scene } from "~/types/op2";
import DieShape from "./DieShape";
import DreadDie from "./DreadDie";

const BONUS_DICE: Die[] = [4, 6, 8, 10, 12];

// O teste pedido por um botão da ficha
export type PendingTest = {
  label: string;
  attribute: Op2Attribute;
  die: Die;
  modifier?: number;
  dc?: number; // sem isso, vale a última dificuldade usada
  dcBonus?: number;
  extras?: Extra[]; // já fazem parte do teste, como o dado de Defender-se
  weapon?: { modifier: number; base: "high" | "low" };
  pair?: number; // menor par que vale crítico
  scene?: Partial<Op2Scene>; // muda junto com o teste
};

export type TestChoice = {
  attribute: Op2Attribute;
  steps: number;
  dc: number;
  modifier: number;
  dice: Die[];
  bondId: string;
  boost: boolean; // gastar 1 de Ímpeto
  dread: Die | null;
  fear: Fear;
};

// Monta o teste antes de rolar: passos, dados bônus, pavor, laço e dificuldade
export default function RollDialog({
  test,
  op2,
  determination,
  dc,
  onRoll,
  onClose,
}: {
  test: PendingTest;
  op2: Op2Data;
  determination: number;
  dc: number;
  onRoll: (choice: TestChoice) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const submitButton = useRef<HTMLButtonElement>(null);
  const [choice, setChoice] = useState<TestChoice>({
    attribute: test.attribute,
    steps: 0,
    dc: (test.dc ?? dc) + (test.dcBonus ?? 0),
    modifier: test.modifier ?? 0,
    dice: [],
    bondId: "",
    boost: false,
    dread: op2.scene.dread,
    fear: "face",
  });
  const change = (changes: Partial<TestChoice>) => setChoice((current) => ({ ...current, ...changes }));

  useEffect(() => {
    dialog.current?.showModal();
    submitButton.current?.focus({ preventScroll: true }); // Enter já rola
  }, []);

  const bonds = op2.relationships.filter((item) => !item.used && rollExpression("", item.bonus));
  const canBoost = op2.profile === "executor" && op2.scene.impulse > 0;
  const fixed = test.extras?.length ?? 0;
  const embraced = choice.dread !== null && choice.fear === "embrace";
  const used = fixed + choice.dice.length + Number(choice.bondId !== "") + Number(choice.boost) + Number(embraced);
  const full = used >= MAX_EXTRA_DICE;

  const attributeDie = currentDie(op2, choice.attribute);
  const skillDie = stepDie(test.die, choice.steps);

  function submit(event: FormEvent) {
    event.preventDefault();
    onRoll(choice);
  }

  return (
    <dialog
      ref={dialog}
      aria-label={`Teste: ${test.label}`}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      className="m-auto max-h-[92dvh] w-[min(30rem,calc(100vw-1.5rem))] overflow-y-auto rounded-xl border border-zinc-700 bg-zinc-900 text-white backdrop:bg-black/75"
    >
      <form onSubmit={submit} className="space-y-5 p-5 text-sm">
        <header className="flex items-center justify-between gap-3">
          <h2 className="min-w-0 truncate text-3xl font-bold leading-none">{test.label}</h2>
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Fechar" className="icon-btn">
            <X size={20} />
          </button>
        </header>

        {/* Os dados que vão ser rolados */}
        <div aria-label="Dados do teste" role="group" className="flex min-h-20 flex-wrap items-center gap-2">
          <DieShape die={attributeDie} text={attributeDie} className={`h-16 w-16 ${OP2_ATTRIBUTES[choice.attribute].color}`} />
          <span className="text-xl text-zinc-400">+</span>
          <DieShape die={skillDie} text={skillDie} className="h-16 w-16 text-zinc-200" />
          {test.extras?.map((extra) => (
            <span key={extra.label} className="chip border-purple-500 text-white">{extra.label} +{extra.expression}</span>
          ))}
          {choice.dice.map((die, i) => (
            <button
              key={i}
              type="button"
              onClick={() => change({ dice: choice.dice.filter((_, other) => other !== i) })}
              aria-label={`Tirar o dado bônus d${die}`}
              title="Tirar este dado"
              className="rounded-md transition hover:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <DieShape die={die} text={`+${die}`} className="h-14 w-14 text-green-400" />
            </button>
          ))}
          {choice.dread && <DieShape die={choice.dread} text={choice.dread} className="h-14 w-14 text-red-500" />}
        </div>

        <Group label="Atributo">
          {ATTRIBUTE_KEYS.map((key) => (
            <button key={key} type="button" aria-pressed={choice.attribute === key} onClick={() => change({ attribute: key })} className="chip flex items-center gap-2">
              <DieShape die={currentDie(op2, key)} className={`h-5 w-5 ${OP2_ATTRIBUTES[key].color}`} />
              {OP2_ATTRIBUTES[key].label}
            </button>
          ))}
        </Group>

        <Group label="Passos na perícia">
          <button type="button" onClick={() => change({ steps: choice.steps - 1 })} disabled={skillDie === 4} aria-label="Descer um passo" className="btn-outline px-2 py-1">
            <Minus size={16} />
          </button>
          <strong className="min-w-24 text-center">
            {choice.steps === 0 ? "Normal" : `${choice.steps > 0 ? "+" : "−"}${Math.abs(choice.steps)}`} (d{skillDie})
          </strong>
          <button type="button" onClick={() => change({ steps: choice.steps + 1 })} disabled={skillDie >= 12} aria-label="Subir um passo" className="btn-outline px-2 py-1">
            <Plus size={16} />
          </button>
        </Group>

        <Group label="Dados bônus" hint={full ? "O teste já tem quatro dados, o máximo." : undefined}>
          {BONUS_DICE.map((die) => (
            <button
              key={die}
              type="button"
              disabled={full}
              onClick={() => change({ dice: [...choice.dice, die] })}
              aria-label={`Somar um d${die}`}
              className="rounded-md transition not-disabled:hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-30"
            >
              <DieShape die={die} text={die} className="h-11 w-11 text-green-400" />
            </button>
          ))}
          {canBoost && (
            <button type="button" aria-pressed={choice.boost} disabled={full && !choice.boost} onClick={() => change({ boost: !choice.boost })} className="chip disabled:opacity-30">
              Ímpeto +1d4
            </button>
          )}
        </Group>

        <Group label="Dado de pavor" hint={choice.dread ? "Tira da soma os dados com valor menor que o dele." : undefined}>
          <DreadDie value={choice.dread} onChange={(dread) => change(dread ? { dread } : { dread, fear: "face" })} />
        </Group>
        {choice.dread && (
          <Group label="Diante do pavor" hint={`${FEAR[choice.fear].hint}.`}>
            {(Object.keys(FEAR) as Fear[]).map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={choice.fear === key}
                disabled={determination < FEAR[key].cost || (key === "embrace" && full && !embraced)}
                onClick={() => change({ fear: key })}
                title={FEAR[key].hint}
                className="chip disabled:opacity-30"
              >
                {FEAR[key].label}
              </button>
            ))}
          </Group>
        )}

        <div className="flex flex-wrap items-end gap-x-6 gap-y-3 font-semibold">
          <label className="flex items-end gap-2">
            Dificuldade
            <NumberInput label="Dificuldade" value={choice.dc} min={1} max={99} onChange={(next) => change({ dc: next })} />
          </label>
          <label className="flex items-end gap-2">
            Modificador
            <NumberInput label="Modificador" value={choice.modifier} min={-20} max={20} onChange={(modifier) => change({ modifier })} />
          </label>
          {bonds.length > 0 && (
            <label className="flex items-end gap-2">
              Laço
              <select value={choice.bondId} onChange={(e) => change({ bondId: e.target.value })} className="max-w-48 cursor-pointer border-b border-zinc-600 bg-zinc-900 px-1">
                <option value="">Nenhum</option>
                {bonds.map((item) => (
                  <option key={item.id} value={item.id} disabled={full && !choice.bondId}>{item.name} (+{item.bonus})</option>
                ))}
              </select>
            </label>
          )}
        </div>

        <div className="sticky bottom-0 -mx-5 -mb-5 bg-zinc-900 px-5 pb-5 pt-3">
          <button ref={submitButton} type="submit" className="btn-primary w-full py-3 text-base">
            <Dices size={20} aria-hidden="true" />
            Rolar
          </button>
        </div>
      </form>
    </dialog>
  );
}

function Group({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className="space-y-2">
      <h3 className="font-display text-lg font-bold leading-none">{label}</h3>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
      {hint && <p className="text-xs text-zinc-400">{hint}</p>}
    </div>
  );
}
