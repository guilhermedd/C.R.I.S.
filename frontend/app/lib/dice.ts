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
  check?: Check; // só nos testes de Ordem 2
  table?: string; // tabela em que o resultado é lido (ver lib/op2Tables.ts)
};

// Teste contra uma dificuldade. Os dois primeiros grupos são o atributo e a perícia.
export type Check = {
  dc: number;
  dread?: number; // Dado de Pavor: tira da soma os dados menores que ele
  weapon?: { modifier: number; base: "high" | "low" };
  pair?: number; // menor par que vale crítico; o normal é 6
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

const MAX_SUMMED = 3; // Ordem 2: rola até quatro dados, soma três

// Ordem 2: com quatro dados, o menor sai da conta
function leftOut({ check, groups }: Roll): { g: number; d: number } | null {
  if (!check) return null;
  const all = groups.flatMap((group, g) => group.dice.map((die, d) => ({ die, g, d })));
  return all.length > MAX_SUMMED ? all.reduce((min, item) => (item.die < min.die ? item : min)) : null;
}

// Dados que não entram na soma: o não escolhido, o excedente e os anulados pelo pavor
export function isDiscarded(roll: Roll, g: number, d: number): boolean {
  const group = roll.groups[g];
  const kept = keptIndex(group);
  if (kept !== null) return kept !== d;
  const out = leftOut(roll);
  return (out?.g === g && out.d === d) || group.dice[d] < (roll.check?.dread ?? 0);
}

export type Outcome = {
  label: string;
  success: boolean;
  critical: boolean;
  high: number; // Resultado Alto
  low: number; // Resultado Baixo
  damage: number | null; // só em ataques que acertam
};

// O pavor só tira o dado da soma: ele ainda conta para o alto, o baixo e o crítico
export function rollOutcome(roll: Roll): Outcome | null {
  const { check, groups } = roll;
  if (!check || groups.length < 2) return null;

  const out = leftOut(roll);
  const values = groups
    .flatMap((group, g) => group.dice.filter((_, d) => !(out?.g === g && out.d === d)))
    .sort((a, b) => b - a);
  const high = values[0];
  const low = values[values.length - 1];

  const everyDie = groups.flatMap((group) => group.dice);
  const fumble = everyDie.every((die) => die === 1) || everyDie.every((die) => die < (check.dread ?? 0));
  const criticalHit = !fumble && values.some((die, i) => die >= (check.pair ?? 6) && die === values[i + 1]);
  const success = !fumble && (criticalHit || rollTotal(roll) >= check.dc);
  const critical = fumble || criticalHit;
  const base = (check.weapon?.base === "low" ? low : high) + (criticalHit ? values[1] : 0);

  return {
    label: `${success ? "Sucesso" : "Falha"}${critical ? (success ? " crítico" : " crítica") : ""}`,
    success,
    critical,
    high,
    low,
    damage: check.weapon && success ? Math.max(0, base + check.weapon.modifier) : null,
  };
}

export function rollTotal(roll: Roll): number {
  return roll.groups.reduce(
    (total, group, g) =>
      total + group.sign * group.dice.reduce((sum, die, d) => sum + (isDiscarded(roll, g, d) ? 0 : die), 0),
    roll.bonus,
  );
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

// Lê um teste pronto, como "6d20+25". "0d20" rola dois dados e vale o menor.
export function parseTest(text: string): { dice: number; bonus: number } | null {
  const match = /^(\d{1,2})d20([+-]\d{1,4})?$/.exec(text);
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

// Muda um dado em um ponto, sem passar das faces dele (habilidade Análise de Ordem 2)
export function nudgeDie(roll: Roll, groupIndex: number, dieIndex: number, amount: 1 | -1): Roll | null {
  const group = roll.groups[groupIndex];
  const from = group.dice[dieIndex];
  const to = from + amount;
  if (to < 1 || to > group.sides) return null;
  return {
    ...roll,
    groups: roll.groups.map((g, i) =>
      i === groupIndex ? { ...g, dice: g.dice.map((die, d) => (d === dieIndex ? to : die)) } : g,
    ),
    rerolls: [...roll.rerolls, { from, to }],
  };
}

// Dano crítico da 1ª edição: multiplica os dados, não os bônus. "19/x3" multiplica por 3.
export function criticalDamage(damage: string, critical: string): string {
  const times = Number(/x(\d)/i.exec(critical)?.[1] ?? 2);
  return damage.replace(/(\d*)d(\d+)/gi, (_, count: string, sides: string) => `${Number(count || 1) * times}d${sides}`);
}

export function rerollLowest(roll: Roll): Roll {
  const all = roll.groups.flatMap((group, g) => group.dice.map((die, d) => ({ die, g, d })));
  if (all.length === 0) return roll;
  const lowest = all.reduce((min, item) => (item.die < min.die ? item : min));
  return rerollDie(roll, lowest.g, lowest.d);
}

function isCheck(value: unknown): value is Check {
  const check = value as Partial<Check> | null;
  return (
    typeof check === "object" &&
    check !== null &&
    typeof check.dc === "number" &&
    (check.dread === undefined || typeof check.dread === "number") &&
    (check.pair === undefined || typeof check.pair === "number") &&
    (check.weapon === undefined || typeof check.weapon?.modifier === "number")
  );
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
    (roll.check === undefined || isCheck(roll.check)) &&
    (roll.table === undefined || typeof roll.table === "string") &&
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
