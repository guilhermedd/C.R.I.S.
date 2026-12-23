import { ATTRIBUTE_SHORT } from "~/constants/attributes";
import { SKILL_RULES } from "~/constants/skills";
import { rollTest } from "~/lib/dice";
import type { Roll } from "~/lib/dice";
import type { UpdateSheet } from "~/lib/useCharacterSheet";
import { SKILL_LABELS, SKILL_NAMES } from "~/types/character";
import type { Character, Skill, SkillName, Training } from "~/types/character";
import { RollButton } from "./Dice";
import { NumberInput } from "./inputs";

const TRAININGS: Training[] = [0, 5, 10, 15];
const NO_SKILL: Skill = { training: 0, bonus: 0 };

export default function Skills({
  character,
  update,
  onRoll,
}: {
  character: Character;
  update: UpdateSheet;
  onRoll: (roll: Roll) => void;
}) {
  const setSkill = (name: SkillName, changes: Partial<Skill>) =>
    update({
      skills: {
        ...character.skills,
        [name]: { ...(character.skills[name] ?? NO_SKILL), ...changes },
      },
    });

  return (
    <section className="panel self-start">
      <h2 className="text-2xl font-bold leading-none">Perícias</h2>
      <table className="w-full text-sm">
        <thead className="text-xs text-zinc-400">
          <tr>
            <th className="w-7"><span className="sr-only">Rolar</span></th>
            <th className="py-2 text-left">Perícia</th>
            <th>Dados</th>
            <th>Bônus</th>
            <th>Treino</th>
            <th>Outros</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800">
          {SKILL_NAMES.map((name) => {
            const { attribute, trainedOnly, loadPenalty } = SKILL_RULES[name];
            const { training, bonus } = character.skills[name] ?? NO_SKILL;
            const label = SKILL_LABELS[name];
            const total = training + bonus;
            const roll = () => onRoll(rollTest(label, character[attribute], total));

            return (
              <tr key={name} className={training > 0 ? "font-semibold text-white" : "text-zinc-400"}>
                <td className="py-1">
                  <RollButton label={`Rolar ${label}`} onClick={roll} />
                </td>
                <td>
                  {/* O dado ao lado já atende o teclado e o leitor de tela */}
                  <button type="button" tabIndex={-1} aria-hidden="true" title={`Rolar ${label}`} onClick={roll} className="w-full cursor-pointer py-1 text-left transition hover:text-purple-400 disabled:pointer-events-none">
                    {label}
                    {trainedOnly && "*"}
                    {loadPenalty && "+"}
                  </button>
                </td>
                <td className="text-center">({ATTRIBUTE_SHORT[attribute]})</td>
                <td className="text-center tabular-nums">({total})</td>
                <td className="text-center">
                  <select
                    aria-label={`Treino de ${label}`}
                    value={training}
                    onChange={(e) => setSkill(name, { training: Number(e.target.value) as Training })}
                    className="w-10 cursor-pointer appearance-none border-b border-current bg-transparent text-center [text-align-last:center] focus:border-purple-500 focus:outline-none"
                  >
                    {TRAININGS.map((value) => (
                      <option key={value} value={value} className="bg-zinc-900 text-white">
                        {value}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="text-center">
                  <NumberInput
                    label={`Outros bônus de ${label}`}
                    value={bonus}
                    min={-99}
                    max={99}
                    onChange={(value) => setSkill(name, { bonus: value })}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="mt-2 text-xs italic">+ Penalidade de carga. * Somente treinada.</p>
    </section>
  );
}
