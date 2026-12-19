export type DiceGroup = {
  sides: number;
  sign: 1 | -1;
  dice: number[];
  keep?: "highest" | "lowest"; // sem isso, todos os dados são somados
};

export type Roll = {
  label: string;
  groups: DiceGroup[];
  bonus: number;
  note?: string;
  rerolls: { from: number; to: number }[];
};

const rollDie = (sides: number) => Math.floor(Math.random() * sides) + 1;
const rollDice = (count: number, sides: number) =>
  Array.from({ length: count }, () => rollDie(sides));

export const notation = ({ sign, dice, sides }: DiceGroup) =>
  `${sign < 0 ? "-" : ""}${dice.length}d${sides}`;

// Posição do dado que vale, quando só um conta
export function keptIndex({ keep, dice }: DiceGroup): number | null {
  if (!keep) return null;
  return dice.indexOf(keep === "highest" ? Math.max(...dice) : Math.min(...dice));
}

export function rollTotal({ groups, bonus }: Roll): number {
  return groups.reduce((total, group) => {
    const kept = keptIndex(group);
    const value =
      kept === null ? group.dice.reduce((sum, die) => sum + die, 0) : group.dice[kept];
    return total + group.sign * value;
  }, bonus);
}

// Teste: um d20 por ponto do atributo, fica o maior.
// Com atributo 0, a regra é rolar dois e ficar com o menor.
export function rollTest(label: string, attribute: number, bonus: number): Roll {
  const zero = attribute <= 0;

  return {
    label,
    groups: [
      {
        sides: 20,
        sign: 1,
        dice: rollDice(zero ? 2 : attribute, 20),
        keep: zero ? "lowest" : "highest",
      },
    ],
    bonus,
    note: zero ? "Atributo 0: vale o menor dado" : undefined,
    rerolls: [],
  };
}

// Lê um teste pronto, como "6d20+25"
export function parseTest(text: string): { dice: number; bonus: number } | null {
  const match = /^([1-9]\d?)d20([+-]\d{1,4})?$/.exec(text);
  return match && { dice: Number(match[1]), bonus: Number(match[2] ?? 0) };
}

export function rollDiceTest(label: string, text: string): Roll | null {
  const test = parseTest(text);
  return test && rollTest(label, test.dice, test.bonus);
}

const MAX_DICE = 100;
const MAX_SIDES = 1000;

// Aceita expressões como "2d6+3" ou "1d8 + 1d6 - 1". Devolve null se não entender.
export function rollExpression(label: string, expression: string, extraBonus = 0): Roll | null {
  const clean = expression.toLowerCase().replace(/\s+/g, "");
  if (!/^[+-]?(\d*d\d+|\d+)([+-](\d*d\d+|\d+))*$/.test(clean)) return null;

  const groups: DiceGroup[] = [];
  let bonus = extraBonus;

  for (const term of clean.match(/[+-]?[^+-]+/g) ?? []) {
    const sign = term.startsWith("-") ? -1 : 1;
    const body = term.replace(/^[+-]/, "");

    if (!body.includes("d")) {
      bonus += sign * Number(body);
      continue;
    }

    const [countText, sidesText] = body.split("d");
    const count = countText === "" ? 1 : Number(countText);
    const sides = Number(sidesText);
    if (count < 1 || count > MAX_DICE || sides < 1 || sides > MAX_SIDES) return null;

    groups.push({ sides, sign, dice: rollDice(count, sides) });
  }

  return { label, groups, bonus, rerolls: [] };
}

// Rola de novo um único dado e mantém os outros
export function rerollDie(roll: Roll, groupIndex: number, dieIndex: number): Roll {
  const group = roll.groups[groupIndex];
  const from = group.dice[dieIndex];
  const to = rollDie(group.sides);

  return {
    ...roll,
    groups: roll.groups.map((g, i) =>
      i === groupIndex ? { ...g, dice: g.dice.map((die, d) => (d === dieIndex ? to : die)) } : g,
    ),
    rerolls: [...roll.rerolls, { from, to }],
  };
}

export function rerollLowest(roll: Roll): Roll {
  const all = roll.groups.flatMap((group, g) => group.dice.map((die, d) => ({ die, g, d })));
  if (all.length === 0) return roll;
  const lowest = all.reduce((min, item) => (item.die < min.die ? item : min));
  return rerollDie(roll, lowest.g, lowest.d);
}

// Confere um lançamento que veio de outra pessoa antes de mostrá-lo na tela
export function isRoll(value: unknown): value is Roll {
  const roll = value as Partial<Roll> | null | undefined;
  const isNumber = (item: unknown) => typeof item === "number";

  return (
    typeof roll === "object" &&
    roll !== null &&
    typeof roll.label === "string" &&
    isNumber(roll.bonus) &&
    (roll.note === undefined || typeof roll.note === "string") &&
    Array.isArray(roll.rerolls) &&
    roll.rerolls.every((reroll) => isNumber(reroll?.from) && isNumber(reroll?.to)) &&
    Array.isArray(roll.groups) &&
    roll.groups.every(
      (group) =>
        isNumber(group?.sides) &&
        isNumber(group.sign) &&
        Array.isArray(group.dice) &&
        group.dice.length > 0 &&
        group.dice.every(isNumber),
    )
  );
}
