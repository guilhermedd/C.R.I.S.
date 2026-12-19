import { useState } from "react";
import type { FormEvent } from "react";
import { D20Icon, RollButton } from "~/components/sheet/Dice";
import { NumberInput } from "~/components/sheet/inputs";
import { rollExpression, rollTest } from "~/lib/dice";
import type { Roll } from "~/lib/dice";

// Rolagem sem ficha: um teste de atributo ou uma expressão qualquer
export default function DiceRoller({ onRoll }: { onRoll: (roll: Roll) => void }) {
  const [attribute, setAttribute] = useState(1);
  const [bonus, setBonus] = useState(0);
  const [expression, setExpression] = useState("");
  const [invalid, setInvalid] = useState(false);

  function handleExpression(event: FormEvent) {
    event.preventDefault();
    const roll = rollExpression(expression.trim(), expression);
    setInvalid(!roll);
    if (roll) onRoll(roll);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <RollButton label="Rolar teste" onClick={() => onRoll(rollTest("Teste", attribute, bonus))} />
        <span className="font-bold">Teste</span>
        <label className="flex items-center gap-2">
          Atributo
          <NumberInput label="Atributo do teste" value={attribute} min={0} max={10} onChange={setAttribute} />
        </label>
        <label className="flex items-center gap-2">
          Bônus
          <NumberInput label="Bônus do teste" value={bonus} onChange={setBonus} />
        </label>
      </div>

      <form onSubmit={handleExpression} className="space-y-1">
        <div className="flex items-end gap-3">
          <input
            value={expression}
            onChange={(e) => {
              setExpression(e.target.value);
              setInvalid(false);
            }}
            placeholder="Rolar dados (ex.: 2d6+3)"
            aria-label="Rolar dados"
            aria-invalid={invalid}
            className="w-full border-b border-white/70 bg-transparent py-1 text-white placeholder:text-white/40 focus:border-purple-500 focus:outline-none"
          />
          <button type="submit" aria-label="Rolar a expressão" className="cursor-pointer hover:text-purple-400">
            <D20Icon className="h-7 w-7" />
          </button>
        </div>
        {invalid && <p role="alert" className="text-sm text-red-400">Use um formato como 2d6+3.</p>}
      </form>
    </div>
  );
}
