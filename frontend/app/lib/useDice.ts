import { useState } from "react";
import { nudgeDie, rerollDie, rerollLowest } from "~/lib/dice";
import type { Roll } from "~/lib/dice";
import { playDiceSound } from "~/lib/diceSound";

type Share = { shareRoll: (roll: Roll) => void; shareReroll: (roll: Roll) => void };

// Rolagem na tela: guarda o resultado, toca o som e envia para a campanha.
// Devolve também as propriedades do painel RollResult.
export function useDice({ shareRoll, shareReroll }: Share) {
  const [roll, setRoll] = useState<Roll | null>(null);

  function handleRoll(next: Roll) {
    setRoll(next);
    playDiceSound();
    shareRoll(next);
  }

  function handleReroll(next: Roll) {
    setRoll(next);
    playDiceSound();
    shareReroll(next);
  }

  // Devolve se o dado mudou mesmo
  function nudge(group: number, die: number, amount: 1 | -1) {
    const next = roll && nudgeDie(roll, group, die, amount);
    if (!next) return false;
    setRoll(next);
    shareReroll(next);
    return true;
  }

  return {
    handleRoll,
    nudge,
    result: {
      roll,
      onClose: () => setRoll(null),
      onReroll: (group: number, die: number) => roll && handleReroll(rerollDie(roll, group, die)),
      onRerollLowest: () => roll && handleReroll(rerollLowest(roll)),
    },
  };
}
