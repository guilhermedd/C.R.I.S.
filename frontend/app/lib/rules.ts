import type { AttributeKey, Character, Class, CharacterWithRelations } from "~/types/character";

// NEX sobe de 5 em 5; o último nível é 99%
export const NEX_LEVELS = [...Array.from({ length: 19 }, (_, i) => (i + 1) * 5), 99];

export const nexLevel = (nex: number) =>
  nex <= 0 ? 0 : nex >= 99 ? NEX_LEVELS.length : Math.ceil(nex / 5);

type RuleInput = Pick<
  Character,
  AttributeKey | "nex" | "skills" | "defense_equipment" | "defense_bonus"
> & { class: Class | null };

type RuleValues = Pick<Character, "pd_per_turn" | "dodge" | "block"> &
  Partial<Pick<Character, "health_max" | "determination_max">>;

// Valor inicial + atributo e, a cada novo nível, o ganho da classe + atributo
function pool(base: number, perLevel: number, attribute: number, level: number) {
  return base + attribute + Math.max(0, level - 1) * (perLevel + attribute);
}

// O que as regras determinam. A determinação usa os pontos de esforço da classe.
// Sem classe (Mundano), vida e determinação ficam por conta do jogador.
export function ruleValues(character: RuleInput): RuleValues {
  const { class: cls, skills } = character;
  const level = nexLevel(character.nex);
  const attribute = (key: AttributeKey | null) => (key ? character[key] : 0);
  const skillBonus = (name: "fortitude" | "reflexos") =>
    (skills[name]?.training ?? 0) + (skills[name]?.bonus ?? 0);
  const defense =
    10 + character.agility + character.defense_equipment + character.defense_bonus;

  const values: RuleValues = {
    pd_per_turn: level,
    dodge: defense + skillBonus("reflexos"),
    block: skillBonus("fortitude"),
  };

  if (cls) {
    values.health_max = pool(cls.hp_base, cls.hp_per_nex, attribute(cls.hp_attribute), level);
    values.determination_max = pool(
      cls.effort_base,
      cls.effort_per_nex,
      attribute(cls.effort_attribute),
      level,
    );
  }

  return values;
}

const POOLS = [
  { max: "health_max", current: "health_current" },
  { max: "determination_max", current: "determination_current" },
] as const;

// Completa uma alteração (NEX, atributo, perícia, defesa) com o que muda por regra.
// Soma só a diferença, então ajustes feitos à mão na ficha são preservados.
export function withRuleChanges(
  character: CharacterWithRelations,
  changes: Partial<Character>,
): Partial<Character> {
  const before = ruleValues(character);
  const after = ruleValues({ ...character, ...changes });
  const result: Partial<Character> = { ...changes };

  for (const key of Object.keys(after) as (keyof RuleValues)[]) {
    const difference = (after[key] ?? 0) - (before[key] ?? 0);
    if (difference !== 0 && !(key in changes)) {
      result[key] = Math.max(0, character[key] + difference);
    }
  }

  for (const { max, current } of POOLS) {
    const newMax = result[max];
    if (max in changes || current in changes || newMax === undefined) continue;
    const gained = newMax - character[max];
    result[current] =
      gained > 0 ? character[current] + gained : Math.min(character[current], newMax);
  }

  return result;
}

// Troca os valores da ficha pelos calculados. Quem estava cheio continua cheio.
export function recalculated(character: CharacterWithRelations): Partial<Character> {
  const result: Partial<Character> = ruleValues(character);

  for (const { max, current } of POOLS) {
    const newMax = result[max];
    if (newMax === undefined) continue;
    result[current] =
      character[current] >= character[max] ? newMax : Math.min(character[current], newMax);
  }

  return result;
}
