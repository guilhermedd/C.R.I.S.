import type { FinalTouches } from "~/components/character/FinalTouchStep";
import { rollExpression } from "~/lib/dice";
import type { Roll } from "~/lib/dice";
import { SKILL_NAMES } from "~/types/character";
import type { CharacterInsert, Skills } from "~/types/character";
import { OP2_APTITUDES, OP2_SKILL_NAMES, OP2_SKILLS } from "~/types/op2";
import type { Die, Op2Attribute, Op2Data, Op2Scene, Op2SkillName } from "~/types/op2";

export const DEFAULT_DC = 7;

export const MAX_IMPULSE = 5;
export const MAX_INSIGHT = 4;

export const emptyScene = (): Op2Scene => ({
  attributes: { physical: 0, mind: 0, emotion: 0 },
  skills: {},
  injuryTests: 0,
  traumaTests: 0,
  dread: null,
  impulse: 0,
  insight: 0,
});

export const emptyOp2 = (): Op2Data => ({
  version: 1,
  attributes: { physical: 6, mind: 6, emotion: 6 },
  skills: Object.fromEntries(
    OP2_SKILL_NAMES.map((name) => [name, { die: 4, attribute: OP2_SKILLS[name].attribute }]),
  ) as Op2Data["skills"],
  profile: null,
  occupation: "",
  age: "",
  level: 1,
  relationships: [],
  era: "moderno",
  aptitudes: OP2_APTITUDES.moderno.map((name) => ({ name, die: 4 })),
  armor: 0,
  scene: emptyScene(),
});

// Completa uma ficha salva antes de algum campo existir
export function completeOp2(saved: Partial<Op2Data>): Op2Data {
  const empty = emptyOp2();
  return {
    ...empty,
    ...saved,
    skills: { ...empty.skills, ...saved.skills },
    scene: { ...empty.scene, ...saved.scene },
  };
}

// Dado do atributo com as mudanças que duram até o fim da cena
export const currentDie = ({ attributes, scene }: Op2Data, name: Op2Attribute): Die =>
  stepDie(attributes[name], scene.attributes[name]);

export const currentSkillDie = ({ skills, scene }: Op2Data, name: Op2SkillName): Die =>
  stepDie(skills[name].die, scene.skills[name] ?? 0);

// O que fazer com o dado de pavor em um teste
export const FEAR = {
  face: { label: "Encarar", cost: 0, hint: "Rola o pavor normalmente" },
  control: { label: "Controlar (1 PD)", cost: 1, hint: "O dado de pavor desce um passo neste teste" },
  embrace: { label: "Abraçar (5 PD)", cost: 5, hint: "O pavor vira um dado bônus e acaba" },
} as const;
export type Fear = keyof typeof FEAR;

const LADDER: Die[] = [4, 6, 8, 10, 12];

// Vantagem sobe o dado um passo e desvantagem desce, dentro de d4 a d12
export function stepDie(die: Die, steps: number): Die {
  if (die === 20) return steps >= 0 ? 20 : stepDie(12, steps + 1);
  const index = LADDER.indexOf(die) + steps;
  return LADDER[Math.min(LADDER.length - 1, Math.max(0, index))];
}

export type Extra = { label: string; expression: string };

export type TestOptions = {
  dc: number;
  steps?: number;
  modifier?: number;
  dread?: Die | null;
  extras?: Extra[]; // dados a mais: laço, ímpeto, defesa
  pair?: number; // menor par que vale crítico
  weapon?: { modifier: number; base: "high" | "low" }; // transforma o teste em ataque
};

export const MAX_EXTRA_DICE = 2; // no máximo quatro dados por teste

// Dado do atributo + dado da perícia contra a dificuldade.
// O passo vale para o dado da perícia.
export function rollOp2Test(
  label: string,
  attribute: Die,
  skill: Die,
  { dc, steps = 0, modifier = 0, dread, extras = [], weapon, pair }: TestOptions,
): Roll {
  const roll = rollExpression(label, `1d${attribute}+1d${stepDie(skill, steps)}`, modifier) as Roll;
  const rolled = extras.map((extra) => ({ ...extra, roll: rollExpression("", extra.expression) }));

  let room = MAX_EXTRA_DICE;
  const groups = rolled
    .flatMap((extra) => extra.roll?.groups ?? [])
    .map((group) => {
      const dice = group.dice.slice(0, room);
      room -= dice.length;
      return { ...group, dice };
    })
    .filter((group) => group.dice.length > 0);

  return {
    ...roll,
    groups: [...roll.groups, ...groups],
    bonus: roll.bonus + rolled.reduce((sum, extra) => sum + (extra.roll?.bonus ?? 0), 0),
    note: extras.length > 0 ? extras.map((extra) => extra.label).join(", ") : undefined,
    check: {
      dc,
      ...(dread && { dread: rollExpression("", `1d${dread}`)?.groups[0].dice[0] }),
      ...(weapon && { weapon }),
      ...(pair && { pair }),
    },
  };
}

// Registro de uma ficha nova. Os campos da 1ª edição ficam com valores neutros.
export function buildOp2Character(
  op2: Op2Data,
  vitals: { health: number; determination: number },
  nex: number,
  touches: FinalTouches,
): CharacterInsert {
  return {
    strength: 1, agility: 1, intellect: 1, presence: 1, vigor: 1,
    skills: Object.fromEntries(SKILL_NAMES.map((name) => [name, { training: 0, bonus: 0 }])) as Skills,
    name: touches.name.trim(),
    player_name: touches.player_name.trim(),
    appearance: touches.appearance.trim(),
    personality: touches.personality.trim(),
    history: touches.history.trim(),
    objective: touches.objective.trim(),
    health_max: vitals.health,
    health_current: vitals.health,
    determination_max: vitals.determination,
    determination_current: vitals.determination,
    nex,
    op2,
  };
}
