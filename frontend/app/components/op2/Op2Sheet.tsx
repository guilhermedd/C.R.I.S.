import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router";
import RollFeed from "~/components/campaign/RollFeed";
import AvatarInput from "~/components/sheet/AvatarInput";
import Bar from "~/components/sheet/Bar";
import ChildList from "~/components/sheet/ChildList";
import type { Field } from "~/components/sheet/ChildList";
import { D20Icon, RollButton, RollResult } from "~/components/sheet/Dice";
import { LineInput, NumberInput } from "~/components/sheet/inputs";
import SaveIndicator from "~/components/sheet/SaveIndicator";
import { DescriptionTab, Facts, RitualsTab, Text } from "~/components/sheet/SheetTabs";
import { rollExpression, rollOutcome } from "~/lib/dice";
import type { Roll } from "~/lib/dice";
import Tabs, { savedTabs } from "~/components/sheet/Tabs";
import { OP2_ABILITIES, OP2_ATTACKS, OP2_EQUIPMENT } from "~/data/op2Catalog";
import { completeOp2, currentDie, currentSkillDie, DEFAULT_DC, FEAR, MAX_IMPULSE, rollOp2Test, stepDie } from "~/lib/op2";
import { NEX_LEVELS } from "~/lib/rules";
import { useCampaignRolls } from "~/lib/useCampaignRolls";
import { useCharacterSheet } from "~/lib/useCharacterSheet";
import { useDice } from "~/lib/useDice";
import { useCharacterCampaign, useLiveVitals } from "~/lib/useSheetCampaign";
import type { Attack, CharacterWithRelations } from "~/types/character";
import { OP2_ERAS, OP2_PROFILES, op2SkillLabel } from "~/types/op2";
import type { Op2Attribute, Op2Data, Op2Era, Op2Profile, Op2Scene, Op2SkillName } from "~/types/op2";
import { Aptitudes, AttributeDice, SkillDice } from "./fields";
import Relationships from "./Relationships";
import RollDialog from "./RollDialog";
import type { PendingTest, TestChoice } from "./RollDialog";
import ScenePanel from "./ScenePanel";

const TABS = {
  combat: "Combate",
  abilities: "Habilidades",
  rituals: "Rituais",
  inventory: "Equipamentos",
  relationships: "Laços",
  description: "Descrição",
} as const;
type Tab = keyof typeof TABS;

const LONG_RANGE_DC = 3;

export default function Op2Sheet({
  initial,
  op2: initialOp2,
  readOnly,
}: {
  initial: CharacterWithRelations;
  op2: Op2Data;
  readOnly: boolean;
}) {
  const { character, update, receive, status, retry } = useCharacterSheet(initial);
  const op2 = completeOp2(character.op2 ?? initialOp2);
  const setOp2 = (changes: Partial<Op2Data>) => update({ op2: { ...op2, ...changes } });

  const [tab, setTab] = useState<Tab>(() => savedTabs("ordem-2", TABS)[0]);
  const [dc, setDc] = useState(DEFAULT_DC);
  const [pending, setPending] = useState<PendingTest | null>(null); // teste aberto na janela

  const campaign = useCharacterCampaign(character.id);
  const { rolls, live, error: rollsError, ...share } = useCampaignRolls(campaign?.id ?? null);
  const dice = useDice(share);
  useLiveVitals(character.id, campaign !== null, receive);

  const skillLabel = (name: Op2SkillName) => op2SkillLabel(name, op2.era);

  // Rola o teste montado na janela e aplica o que ele gasta ou muda na ficha
  function roll(test: PendingTest, choice: TestChoice) {
    const bond = op2.relationships.find((item) => item.id === choice.bondId);
    const { dread, fear, boost } = choice;
    if (test.dc === undefined) setDc(Math.max(1, choice.dc - (test.dcBonus ?? 0)));

    const result = rollOp2Test(test.label, currentDie(op2, choice.attribute), test.die, {
      dc: choice.dc,
      steps: choice.steps,
      modifier: choice.modifier,
      dread: dread && fear !== "embrace" ? stepDie(dread, fear === "control" ? -1 : 0) : null,
      extras: [
        ...(test.extras ?? []),
        ...choice.dice.map((die) => ({ label: `Bônus d${die}`, expression: `1d${die}` })),
        ...(bond ? [{ label: `Laço com ${bond.name}`, expression: bond.bonus }] : []),
        ...(boost ? [{ label: "Ímpeto", expression: "1d4" }] : []),
        ...(dread && fear === "embrace" ? [{ label: "Pavor abraçado", expression: `1d${dread}` }] : []),
      ],
      weapon: test.weapon,
      pair: test.pair,
    });
    dice.handleRoll(result);
    setPending(null);
    if (readOnly) return;

    const failed = op2.profile === "executor" && rollOutcome(result)?.success === false;
    const impulse = Math.min(MAX_IMPULSE, op2.scene.impulse - (boost ? 1 : 0) + (failed ? 1 : 0));
    const calmed = fear === "embrace" || result.check?.dread === 1;
    const next: Op2Data = {
      ...op2,
      relationships: bond
        ? op2.relationships.map((item) => (item.id === bond.id ? { ...item, used: true } : item))
        : op2.relationships,
      scene: { ...op2.scene, ...test.scene, impulse, dread: calmed ? null : dread },
    };
    const cost = dread ? FEAR[fear].cost : 0;
    if (cost > 0) update({ op2: next, determination_current: character.determination_current - cost });
    else if (JSON.stringify(next) !== JSON.stringify(op2)) update({ op2: next });
  }

  function askSkill(name: Op2SkillName, label: string, options: Partial<PendingTest> = {}) {
    const { attribute, bonus = 0 } = op2.skills[name];
    setPending({
      label,
      attribute,
      die: currentSkillDie(op2, name),
      ...options,
      modifier: bonus + (options.modifier ?? 0),
    });
  }

  // Teste para resistir a uma lesão ou a um trauma: fica mais difícil a cada vez
  function askLast(name: Op2SkillName, attribute: Op2Attribute, label: string, tests: number, scene: Partial<Op2Scene>) {
    askSkill(name, label, { attribute, dc: DEFAULT_DC + 3 * tests, scene });
  }

  function askAttack(attack: Attack, far: boolean) {
    askSkill(attack.skill ?? "luta", `Ataque: ${attack.name}`, {
      dcBonus: far ? LONG_RANGE_DC : 0,
      modifier: attack.attack_bonus,
      weapon: { modifier: attack.damage_bonus, base: attack.damage === "RB" ? "low" : "high" },
      pair: Number(/^[1-6]$/.exec(attack.critical.trim())?.[0]) || undefined,
    });
  }

  return (
    <div data-edition="2" data-profile={op2.profile ?? undefined} className="grid gap-6 text-white md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_23rem_minmax(0,1.25fr)] lg:grid-rows-[auto_1fr]">
      <fieldset disabled={readOnly} className="contents">
        <header className="panel flex items-center gap-5 md:col-span-2">
          <AvatarInput character={character} onChange={(avatar_url) => update({ avatar_url })} />
          <div className="grid min-w-0 flex-1 gap-x-6 gap-y-1 sm:grid-cols-2">
            <LineInput label="Personagem" required value={character.name} onChange={(name) => update({ name })} />
            <LineInput label="Jogador" value={character.player_name ?? ""} onChange={(player_name) => update({ player_name })} />
            <LineInput label={OP2_ERAS[op2.era].occupation} value={op2.occupation} onChange={(occupation) => setOp2({ occupation })} />
            <LineInput label="Idade" value={op2.age} onChange={(age) => setOp2({ age })} />
          </div>
        </header>

        <div className="min-w-0 space-y-5 lg:col-start-1">
          <div className="panel space-y-5">
          <AttributeDice op2={op2} onChange={setOp2} scene />

          <div className="flex flex-wrap items-end justify-between gap-4 text-sm font-bold">
            <label className="flex items-end gap-2">
              Perfil
              <select
                value={op2.profile ?? ""}
                onChange={(e) => setOp2({ profile: (e.target.value || null) as Op2Profile | null })}
                className="cursor-pointer border-b border-white/70 bg-zinc-900 px-1"
              >
                <option value="">Escolher</option>
                {Object.entries(OP2_PROFILES).map(([key, { label }]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </label>
            <label className="flex items-end gap-2">
              Nível
              <NumberInput label="Nível" value={op2.level} min={0} max={99} onChange={(level) => setOp2({ level })} />
            </label>
            <label className="flex items-end gap-2">
              Ambientação
              <select
                value={op2.era}
                onChange={(e) => setOp2({ era: e.target.value as Op2Era })}
                className="cursor-pointer border-b border-white/70 bg-zinc-900 px-1"
              >
                {Object.entries(OP2_ERAS).map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
              </select>
            </label>
            <label className="flex items-end gap-2">
              NEX
              <select
                value={character.nex}
                onChange={(e) => update({ nex: Number(e.target.value) })}
                className="cursor-pointer border-b border-white/70 bg-zinc-900 px-1"
              >
                {[0, ...NEX_LEVELS].map((nex) => <option key={nex} value={nex}>{nex}%</option>)}
              </select>
            </label>
          </div>
          {op2.profile && <p className={`border-l-4 pl-3 text-sm text-white/70 ${OP2_PROFILES[op2.profile].border}`}>{OP2_PROFILES[op2.profile].description}</p>}

          <Bar
            label="Pontos de Vida"
            color="bg-red-700"
            current={character.health_current}
            max={character.health_max}
            onCurrent={(health_current) => update({ health_current })}
            onMax={(health_max) => update({ health_max })}
          />
          <Bar
            label="Pontos de Determinação"
            color="bg-cyan-800"
            current={character.determination_current}
            max={character.determination_max}
            onCurrent={(determination_current) => update({ determination_current })}
            onMax={(determination_max) => update({ determination_max })}
          />
          </div>

          <ScenePanel
            op2={op2}
            determination={character.determination_current}
            onScene={(changes) => setOp2({ scene: { ...op2.scene, ...changes } })}
            onArmor={(armor) => setOp2({ armor })}
            onSpend={(amount) => update({ determination_current: character.determination_current - amount })}
            onRoll={dice.handleRoll}
            onInjuryTest={() =>
              askLast("vigor", "physical", "Teste de lesão", op2.scene.injuryTests, { injuryTests: op2.scene.injuryTests + 1 })
            }
            onTraumaTest={() =>
              askLast("disciplina", "emotion", "Teste de trauma", op2.scene.traumaTests, { traumaTests: op2.scene.traumaTests + 1 })
            }
          />
        </div>

        <section className="space-y-4">
          <div className="panel">
            <h2 className="text-2xl font-bold leading-none">Perícias</h2>
            <SkillDice
              op2={op2}
              onChange={setOp2}
              onRoll={(name) => askSkill(name, skillLabel(name))}
            />
            <h2 className="mt-5 text-2xl font-bold leading-none">Aptidões</h2>
            <Aptitudes
              value={op2.aptitudes}
              onChange={(aptitudes) => setOp2({ aptitudes })}
              onRoll={({ name, die }) => setPending({ label: `Aptidão: ${name}`, attribute: "mind", die })}
            />
          </div>
        </section>
      </fieldset>

      <div className="min-w-0 space-y-3 md:col-span-2 lg:col-span-1 lg:col-start-3 lg:row-span-2 lg:row-start-1">
        {readOnly ? (
          <p className="text-right text-sm text-white/50">Ficha de outro jogador: somente leitura</p>
        ) : (
          <SaveIndicator status={status} onRetry={() => void retry()} />
        )}

        <Tabs id="ordem-2" tabs={TABS} value={tab} onChange={setTab} />

        <div role="tabpanel" id="sheet-panel" aria-labelledby={`tab-${tab}`} className="pt-3">
          {tab === "combat" && (
            <CombatTab
              characterId={character.id}
              readOnly={readOnly}
              onRoll={dice.handleRoll}
              onAttack={askAttack}
              onDefend={(name) => askSkill(name, "Defender-se", { extras: [{ label: "Defesa", expression: "1d6" }] })}
            />
          )}
          {tab === "abilities" && (
            <ChildList
              table="character_abilities"
              readOnly={readOnly}
              characterId={character.id}
              fields={ABILITY_FIELDS}
              fixed={{ category: "outro" }}
              addLabel="Nova Habilidade"
              emptyText="Você ainda não adicionou habilidades"
              searchable={{ label: "Buscar habilidade" }}
              catalog={{ title: "Habilidades prontas", entries: OP2_ABILITIES }}
            >
              {(ability) => (
                <>
                  <Facts items={[["Custo", ability.cost]]} />
                  <Text text={ability.description} />
                </>
              )}
            </ChildList>
          )}
          {tab === "rituals" && <RitualsTab characterId={character.id} readOnly={readOnly} />}
          {tab === "inventory" && (
            <ChildList
              table="character_items"
              readOnly={readOnly}
              characterId={character.id}
              fields={EQUIPMENT_FIELDS}
              fixed={{ category: "0", space: 1, quantity: 1, equipped: false }}
              addLabel="Novo Equipamento"
              emptyText="Você ainda não possui equipamentos"
              searchable={{ label: "Buscar equipamento" }}
              catalog={{ title: "Equipamentos prontos", entries: OP2_EQUIPMENT }}
              validate={(values) => (Number(values.quantity) < 0 ? "A quantidade não pode ser negativa." : null)}
            >
              {(item) => (
                <>
                  <Facts items={[["Quantidade", item.quantity === 1 ? null : String(item.quantity)]]} />
                  <Text text={item.description} />
                </>
              )}
            </ChildList>
          )}
          {tab === "relationships" && (
            <Relationships value={op2.relationships} onChange={(relationships) => setOp2({ relationships })} readOnly={readOnly} />
          )}
          {tab === "description" && (
            <DescriptionTab character={character} update={update} onRoll={dice.handleRoll} readOnly={readOnly} />
          )}
        </div>

        {campaign && (
          <section className="space-y-3 pt-6">
            <h2 className="flex items-baseline justify-between gap-3 border-b border-zinc-800 pb-2 font-bold">
              Lançamentos da campanha
              <Link to={`/campaigns/${campaign.id}`} className="truncate text-sm font-normal text-purple-400 hover:text-purple-300">
                {campaign.name}
              </Link>
            </h2>
            <RollFeed rolls={rolls} live={live} error={rollsError} />
          </section>
        )}
      </div>

      {pending && (
        <RollDialog
          test={pending}
          op2={op2}
          determination={character.determination_current}
          dc={dc}
          onRoll={(choice) => roll(pending, choice)}
          onClose={() => setPending(null)}
        />
      )}

      <RollResult
        {...dice.result}
        nudge={
          readOnly || op2.profile !== "analista"
            ? undefined
            : {
                left: op2.scene.insight,
                onNudge: (group, die, amount) => {
                  if (dice.nudge(group, die, amount)) setOp2({ scene: { ...op2.scene, insight: op2.scene.insight - 1 } });
                },
              }
        }
      />
    </div>
  );
}

const ABILITY_FIELDS: Field[] = [
  { key: "name", label: "Nome", required: true },
  { key: "cost", label: "Custo" },
  { key: "description", label: "Descrição", type: "textarea" },
];

const EQUIPMENT_FIELDS: Field[] = [
  { key: "name", label: "Nome", required: true },
  { key: "quantity", label: "Quantidade", type: "number", initial: 1 },
  { key: "description", label: "Descrição", type: "textarea" },
];

const ATTACK_FIELDS: Field[] = [
  { key: "name", label: "Nome", required: true },
  {
    key: "skill",
    label: "Perícia",
    type: "select",
    initial: "luta",
    options: [
      { value: "luta", label: "Luta" },
      { value: "pontaria", label: "Pontaria" },
    ],
  },
  {
    key: "damage",
    label: "Dano",
    type: "select",
    initial: "RA",
    options: [
      { value: "RA", label: "Resultado Alto + arma" },
      { value: "RB", label: "Resultado Baixo + arma" },
    ],
  },
  { key: "damage_bonus", label: "Modificador da arma", type: "number", initial: 0 },
  { key: "attack_bonus", label: "Bônus de ataque", type: "number", initial: 0 },
  { key: "critical", label: "Crítico com par a partir de (padrão 6)" },
  { key: "damage_type", label: "Tipo de dano" },
  { key: "range", label: "Alcance" },
  { key: "special", label: "Especial" },
  { key: "notes", label: "Anotações", type: "textarea" },
];

const GENERAL_ACTIONS: [string, string][] = [
  ["Atrapalhar", "vença a Percepção do alvo: −1 passo em tudo até o fim da rodada."],
  ["Fintar", "Enganação contra Intuição: +2 passos no seu próximo ataque contra o alvo."],
  ["Mirar", "+1d6 em ataques à distância contra o alvo na próxima rodada."],
  ["Preparar", "diga a ação e o gatilho; ela acontece antes dele."],
  ["Erguer-se, sacar ou guardar", "gasta a ação, ou é livre com −1 passo em todos os testes da rodada."],
];

const MANEUVERS: [string, string][] = [
  ["Agarrar", "o alvo não sai do lugar e ataca com −1 passo."],
  ["Derrubar", "o alvo cai. Vencendo por 5, sofre o seu resultado baixo."],
  ["Desarmar", "o alvo larga o item. Vencendo por 5, ele fica com você."],
  ["Empurrar", "o alvo recua. Vencendo por 5, tem −1 passo no próximo teste."],
  ["Quebrar", "o dano vai para um item do alvo."],
];

const SITUATIONS: [string, string][] = [
  ["Caído", "−1 passo em testes físicos. É mais fácil de acertar de perto (+1 passo) e mais difícil de longe (DT +3)."],
  ["Cobertura", "DT +3. Se for total, não pode ser atacado."],
  ["Ocultação", "quem ataca tem −1 passo, ou −2 se for total."],
  ["Atirar em quem luta corpo a corpo", "−2 passos, ou role 1d6: ímpar acerta outra pessoa da luta."],
  ["Dois ataques corpo a corpo cruzados", "vence o maior resultado; no empate, os dois acertam. A DT 7 continua valendo."],
];

function Rules({ title, items }: { title: string; items: [string, string][] }) {
  return (
    <div>
      <h3 className="font-display text-lg font-bold text-white">{title}</h3>
      <ul className="space-y-1">
        {items.map(([name, text]) => (
          <li key={name}><strong className="text-white">{name}:</strong> {text}</li>
        ))}
      </ul>
    </div>
  );
}

function CombatTab({
  characterId,
  readOnly,
  onRoll,
  onAttack,
  onDefend,
}: {
  characterId: string;
  readOnly: boolean;
  onRoll: (roll: Roll) => void;
  onAttack: (attack: Attack, far: boolean) => void;
  onDefend: (skill: "acrobacia" | "luta") => void;
}) {
  const [expression, setExpression] = useState("");
  const [invalid, setInvalid] = useState(false);

  function handleRoll(event: FormEvent) {
    event.preventDefault();
    const roll = rollExpression(expression.trim(), expression);
    setInvalid(!roll);
    if (roll) onRoll(roll);
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleRoll} className="flex items-end gap-3">
        <input
          value={expression}
          onChange={(e) => {
            setExpression(e.target.value);
            setInvalid(false);
          }}
          placeholder="Rolar dados (ex.: 1d8+1d6)"
          aria-label="Rolar dados"
          aria-invalid={invalid}
          className={`w-full border-b bg-transparent py-1 placeholder:text-white/40 focus:outline-none ${invalid ? "border-red-400" : "border-white/70 focus:border-purple-500"}`}
        />
        <button type="submit" aria-label="Rolar a expressão" className="cursor-pointer hover:text-purple-400">
          <D20Icon className="h-7 w-7" />
        </button>
      </form>

      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="mr-auto text-zinc-400">Defender-se (+1d6), contra um ataque escolhido antes dos dados:</span>
        <button type="button" onClick={() => onDefend("acrobacia")} className="btn-outline py-1">Acrobacia</button>
        <button type="button" onClick={() => onDefend("luta")} className="btn-outline py-1">Luta</button>
      </div>

      <details className="rounded-lg bg-zinc-900 p-4 text-sm">
        <summary className="cursor-pointer font-bold">Regras de combate</summary>
        <div className="mt-3 space-y-4 text-zinc-300">
          <p>
            Não há iniciativa. A rodada tem três fases, nesta ordem: ações gerais, ataques à distância e ataques
            corpo a corpo. Cada um age em uma delas, e tudo dentro da mesma fase acontece ao mesmo tempo.
          </p>
          <Rules title="Ações gerais" items={GENERAL_ACTIONS} />
          <Rules title="Manobras, no lugar de um ataque corpo a corpo" items={MANEUVERS} />
          <Rules title="Situações" items={SITUATIONS} />
        </div>
      </details>

      <ChildList
        table="character_attacks"
        readOnly={readOnly}
        characterId={characterId}
        fields={ATTACK_FIELDS}
        catalog={{ title: "Ataques prontos", entries: OP2_ATTACKS }}
        addLabel="Novo Ataque"
        emptyText="Você ainda não possui ataques"
      >
        {(attack) => (
          <div className="space-y-2">
            <h3 className="font-bold">{attack.name}</h3>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <span className="flex items-center gap-2">
                <RollButton label={`Rolar ataque de ${attack.name}`} onClick={() => onAttack(attack, false)} />
                Atacar ({attack.skill === "pontaria" ? "Pontaria" : "Luta"})
              </span>
              {attack.skill === "pontaria" && (
                <span className="flex items-center gap-2">
                  <RollButton label={`Rolar ataque de ${attack.name} em alcance longo`} onClick={() => onAttack(attack, true)} />
                  Alcance longo (DT +{LONG_RANGE_DC})
                </span>
              )}
            </div>
            <Facts
              items={[
                ["Dano", `${attack.damage} ${attack.damage_bonus < 0 ? "−" : "+"} ${Math.abs(attack.damage_bonus)}`],
                ["Tipo", attack.damage_type],
                ["Alcance", attack.range],
                ["Especial", attack.special],
              ]}
            />
            <Text text={attack.notes} />
          </div>
        )}
      </ChildList>
    </div>
  );
}
