import type { FinalTouches } from "~/components/character/FinalTouchStep";
import { NEX_LEVELS, ruleValues } from "~/lib/rules";
import { SKILL_NAMES } from "~/types/character";
import type {
  Attribute,
  CharacterInsert,
  ClassChoice,
  Origin,
  Skills,
} from "~/types/character";

const TRAINED = 5;

// Junta as escolhas das quatro etapas no registro que vai para o banco
export function buildCharacter(
  attributes: Attribute,
  origin: Origin,
  classChoice: ClassChoice,
  touches: FinalTouches,
): CharacterInsert {
  const cls = classChoice === "mundano" ? null : classChoice;
  const nex = cls ? NEX_LEVELS[0] : 0;

  const skills = Object.fromEntries(
    SKILL_NAMES.map((skill) => [
      skill,
      { training: origin.trained_skills.includes(skill) ? TRAINED : 0, bonus: 0 },
    ]),
  ) as Skills;

  const rules = ruleValues({
    ...attributes,
    nex,
    skills,
    defense_equipment: 0,
    defense_bonus: 0,
    class: cls,
  });

  return {
    ...attributes,
    ...rules,
    health_current: rules.health_max ?? 0,
    determination_current: rules.determination_max ?? 0,
    name: touches.name.trim(),
    player_name: touches.player_name.trim(),
    appearance: touches.appearance.trim(),
    personality: touches.personality.trim(),
    history: touches.history.trim(),
    objective: touches.objective.trim(),
    proficiencies: cls?.proficiencies ?? "",
    origin_id: origin.id,
    class_id: cls?.id ?? null,
    nex,
    skills,
  };
}
