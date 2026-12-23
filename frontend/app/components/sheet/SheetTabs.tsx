import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { TEXT_AREAS } from "~/components/character/FinalTouchStep";
import ClassDetailsView from "~/components/character/ClassDetailsView";
import { SKILL_RULES } from "~/constants/skills";
import { criticalDamage, rollExpression, rollTest } from "~/lib/dice";
import type { Roll } from "~/lib/dice";
import type { UpdateSheet } from "~/lib/useCharacterSheet";
import { SKILL_LABELS } from "~/types/character";
import type { Attack, CharacterWithRelations, Class } from "~/types/character";
import { OP1_ITEMS, OP1_WEAPONS } from "~/data/op1Catalog";
import ChildList from "./ChildList";
import type { Field } from "./ChildList";
import { D20Icon, RollButton } from "./Dice";
import Tabs, { savedTabs } from "./Tabs";

const TABS = {
  combat: "Combate",
  abilities: "Habilidades",
  rituals: "Rituais",
  inventory: "Inventário",
  description: "Descrição",
} as const;
export type Tab = keyof typeof TABS;
export const firstTab = () => savedTabs("ordem-1", TABS)[0];

type Props = {
  character: CharacterWithRelations;
  update: UpdateSheet;
  onRoll: (roll: Roll) => void;
  readOnly: boolean; // ficha aberta pelo mestre
};

type AbilitiesProps = {
  classProgress: ReactNode;
  abilitiesVersion: number;
  onAbilitiesChanged: () => void;
};

export default function SheetTabs({
  tab,
  onTab,
  ...props
}: Props & AbilitiesProps & { tab: Tab; onTab: (tab: Tab) => void }) {

  return (
    <section className="min-w-0 space-y-6">
      <Tabs id="ordem-1" tabs={TABS} value={tab} onChange={onTab} />

      <div role="tabpanel" id="sheet-panel" aria-labelledby={`tab-${tab}`}>
        {tab === "combat" && <CombatTab {...props} />}
        {tab === "abilities" && <AbilitiesTab {...props} />}
        {tab === "rituals" && <RitualsTab characterId={props.character.id} readOnly={props.readOnly} />}
        {tab === "inventory" && <InventoryTab character={props.character} readOnly={props.readOnly} />}
        {tab === "description" && <DescriptionTab {...props} />}
      </div>
    </section>
  );
}

const toOptions = (values: readonly string[]) => values.map((value) => ({ value, label: value }));

/* ---------- Combate ---------- */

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
  { key: "damage", label: "Dano", required: true, placeholder: "1d6+2" },
  { key: "critical", label: "Crítico", initial: "x2" },
  { key: "attack_bonus", label: "Bônus de ataque", type: "number", initial: 0 },
  { key: "damage_bonus", label: "Bônus de dano", type: "number", initial: 0 },
  { key: "damage_type", label: "Tipo de dano" },
  { key: "range", label: "Alcance" },
  { key: "special", label: "Especial" },
  { key: "notes", label: "Anotações", type: "textarea" },
];

function CombatTab({ character, onRoll, readOnly }: Props) {
  const [expression, setExpression] = useState("");
  const [invalid, setInvalid] = useState(false);

  function handleRoll(event: FormEvent) {
    event.preventDefault();
    const roll = rollExpression(expression.trim(), expression);
    setInvalid(!roll);
    if (roll) onRoll(roll);
  }

  function rollAttack(attack: Attack) {
    const skill = attack.skill ?? "luta";
    const { training = 0, bonus = 0 } = character.skills[skill] ?? {};
    const attribute = character[SKILL_RULES[skill].attribute];
    onRoll(rollTest(`Ataque: ${attack.name}`, attribute, training + bonus + attack.attack_bonus));
  }

  function rollDamage(attack: Attack, critical = false) {
    const damage = critical ? criticalDamage(attack.damage, attack.critical) : attack.damage;
    const roll = rollExpression(`Dano${critical ? " crítico" : ""}: ${attack.name}`, damage, attack.damage_bonus);
    if (roll) onRoll(roll);
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleRoll} className="space-y-1 pt-4">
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

      <ChildList
        table="character_attacks"
        readOnly={readOnly}
        characterId={character.id}
        fields={ATTACK_FIELDS}
        addLabel="Novo Ataque"
        catalog={{ title: "Armas prontas", entries: OP1_WEAPONS }}
        emptyText="Você ainda não possui ataques"
        validate={(values) =>
          rollExpression("", String(values.damage)) ? null : "Escreva o dano em um formato como 1d6+2."
        }
      >
        {(attack) => (
          <div className="space-y-2">
            <h3 className="font-bold">{attack.name}</h3>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <span className="flex items-center gap-2">
                <RollButton label={`Rolar ataque de ${attack.name}`} onClick={() => rollAttack(attack)} />
                Ataque ({SKILL_LABELS[attack.skill ?? "luta"]})
              </span>
              <span className="flex items-center gap-2">
                <RollButton label={`Rolar dano de ${attack.name}`} onClick={() => rollDamage(attack)} />
                Dano {attack.damage}
                {attack.damage_bonus !== 0 &&
                  ` ${attack.damage_bonus > 0 ? "+" : "−"} ${Math.abs(attack.damage_bonus)}`}
              </span>
              <span className="flex items-center gap-2">
                <RollButton label={`Rolar dano crítico de ${attack.name}`} onClick={() => rollDamage(attack, true)} />
                Dano crítico
              </span>
            </div>
            <Facts
              items={[
                ["Crítico", attack.critical],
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

/* ---------- Habilidades ---------- */

const ABILITY_FIELDS: Field[] = [
  { key: "name", label: "Nome", required: true },
  {
    key: "category",
    label: "Categoria",
    type: "select",
    initial: "poder",
    options: [
      { value: "classe", label: "Classe" },
      { value: "trilha", label: "Trilha" },
      { value: "origem", label: "Origem" },
      { value: "poder", label: "Poder" },
      { value: "paranormal", label: "Paranormal" },
      { value: "outro", label: "Outro" },
    ],
  },
  { key: "cost", label: "Custo" },
  { key: "description", label: "Descrição", type: "textarea" },
];

export function AbilitiesTab({
  character,
  readOnly,
  classProgress,
  abilitiesVersion,
  onAbilitiesChanged,
}: Props & AbilitiesProps) {
  const { origin, class: cls } = character;

  return (
    <div className="space-y-4">
      {classProgress}

      <ChildList
        key={abilitiesVersion}
        table="character_abilities"
        readOnly={readOnly}
        onChanged={onAbilitiesChanged}
        characterId={character.id}
        fields={ABILITY_FIELDS}
        addLabel="Nova Habilidade"
        emptyText="Você ainda não adicionou habilidades"
      >
        {(ability) => (
          <div className="space-y-2">
            <h3 className="font-bold">{ability.name}</h3>
            <Facts items={[["Categoria", capitalize(ability.category)], ["Custo", ability.cost]]} />
            <Text text={ability.description} />
          </div>
        )}
      </ChildList>

      {origin && (
        <details className="rounded-md bg-zinc-900 p-4">
          <summary className="cursor-pointer font-bold">Origem: {origin.power_name}</summary>
          <Text text={origin.power_description} />
        </details>
      )}
      {cls && <ClassReference cls={cls} />}
    </div>
  );
}

// Os detalhes da classe só são buscados quando a seção é aberta
function ClassReference({ cls }: { cls: Class }) {
  const [open, setOpen] = useState(false);

  return (
    <section className="rounded-md bg-zinc-900 p-4">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="w-full cursor-pointer text-left font-bold"
      >
        {open ? "▾" : "▸"} Classe: {cls.name}
      </button>
      {open && <ClassDetailsView cls={cls} />}
    </section>
  );
}

/* ---------- Rituais ---------- */

const RITUAL_FIELDS: Field[] = [
  { key: "name", label: "Nome", required: true },
  {
    key: "element",
    label: "Elemento",
    type: "select",
    initial: "conhecimento",
    options: [
      { value: "conhecimento", label: "Conhecimento" },
      { value: "energia", label: "Energia" },
      { value: "morte", label: "Morte" },
      { value: "sangue", label: "Sangue" },
      { value: "medo", label: "Medo" },
    ],
  },
  { key: "circle", label: "Círculo", type: "select", initial: "1", options: toOptions(["1", "2", "3", "4"]) },
  { key: "cost", label: "Custo" },
  { key: "execution", label: "Execução" },
  { key: "range", label: "Alcance" },
  { key: "target", label: "Alvo" },
  { key: "area", label: "Área" },
  { key: "duration", label: "Duração" },
  { key: "resistance", label: "Resistência" },
  { key: "description", label: "Descrição", type: "textarea" },
  { key: "discente", label: "Discente", type: "textarea" },
  { key: "verdadeiro", label: "Verdadeiro", type: "textarea" },
];

export function RitualsTab({ characterId, readOnly }: { characterId: string; readOnly: boolean }) {
  return (
    <ChildList
      table="character_rituals"
      readOnly={readOnly}
      characterId={characterId}
      fields={RITUAL_FIELDS}
      addLabel="Novo Ritual"
      emptyText="Você ainda não possui rituais"
    >
      {(ritual) => (
        <div className="space-y-2">
          <h3 className="font-bold">{ritual.name}</h3>
          <Facts
            items={[
              ["Elemento", capitalize(ritual.element)],
              ["Círculo", String(ritual.circle)],
              ["Custo", ritual.cost],
              ["Execução", ritual.execution],
              ["Alcance", ritual.range],
              ["Alvo", ritual.target],
              ["Área", ritual.area],
              ["Duração", ritual.duration],
              ["Resistência", ritual.resistance],
            ]}
          />
          <Text text={ritual.description} />
          <Text title="Discente" text={ritual.discente} />
          <Text title="Verdadeiro" text={ritual.verdadeiro} />
        </div>
      )}
    </ChildList>
  );
}

/* ---------- Inventário ---------- */

// Limite pela Força; habilidades e mochilas que aumentam a carga não entram na conta
const SPACES_PER_STRENGTH = 5;
const NO_STRENGTH_SPACES = 2;

const ITEM_FIELDS: Field[] = [
  { key: "name", label: "Nome", required: true },
  { key: "category", label: "Categoria", type: "select", initial: "0", options: toOptions(["0", "I", "II", "III", "IV"]) },
  { key: "space", label: "Espaço", type: "number", initial: 1 },
  { key: "quantity", label: "Quantidade", type: "number", initial: 1 },
  { key: "equipped", label: "Equipado", type: "checkbox", initial: false },
  { key: "description", label: "Descrição", type: "textarea" },
];

function InventoryTab({ character, readOnly }: { character: CharacterWithRelations; readOnly: boolean }) {
  const { id: characterId, strength } = character;
  const capacity = strength > 0 ? strength * SPACES_PER_STRENGTH : NO_STRENGTH_SPACES;

  return (
    <ChildList
      table="character_items"
      readOnly={readOnly}
      characterId={characterId}
      fields={ITEM_FIELDS}
      addLabel="Novo Item"
      catalog={{ title: "Itens prontos", entries: OP1_ITEMS }}
      summary={(rows) => {
        const used = rows.reduce((sum, item) => sum + item.space * item.quantity, 0);
        return (
          <p className={`text-sm ${used > capacity ? "text-red-400" : "text-zinc-400"}`}>
            Carga: <strong className="tabular-nums text-white">{used}/{capacity}</strong> espaços
            {used > capacity && ". Você está sobrecarregado."}
          </p>
        );
      }}
      emptyText="Seu inventário está vazio"
      validate={(values) =>
        Number(values.quantity) < 0 || Number(values.space) < 0
          ? "Espaço e quantidade não podem ser negativos."
          : null
      }
    >
      {(item) => (
        <div className="space-y-2">
          <h3 className="font-bold">
            {item.name}
            {item.quantity !== 1 && ` ×${item.quantity}`}
          </h3>
          <Facts
            items={[
              ["Categoria", item.category],
              ["Espaço", String(item.space)],
              ["Equipado", item.equipped ? "Sim" : null],
            ]}
          />
          <Text text={item.description} />
        </div>
      )}
    </ChildList>
  );
}

/* ---------- Descrição ---------- */

const DESCRIPTION_FIELDS = [
  ...TEXT_AREAS,
  { key: "notes", label: "Anotações", placeholder: "Pistas, contatos, lembretes..." },
] as const;

export function DescriptionTab({ character, update, readOnly }: Props) {
  return (
    <div className="space-y-4">
      {DESCRIPTION_FIELDS.map(({ key, label, placeholder }) => (
        <label key={key} className="block space-y-1">
          <span className="font-bold">{label}</span>
          <textarea
            rows={5}
            value={character[key] ?? ""}
            onChange={(e) => update({ [key]: e.target.value })}
            placeholder={readOnly ? "Vazio" : placeholder}
            readOnly={readOnly}
            className="w-full rounded-sm border border-white/20 bg-zinc-900 px-2 py-1.5 placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </label>
      ))}
    </div>
  );
}

/* ---------- Apoio ---------- */

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export function Facts({ items }: { items: [label: string, value: string | null][] }) {
  return (
    <dl className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
      {items.map(
        ([label, value]) =>
          value && (
            <div key={label} className="flex gap-1">
              <dt className="text-purple-400">{label}:</dt>
              <dd>{value}</dd>
            </div>
          ),
      )}
    </dl>
  );
}

export function Text({ title, text }: { title?: string; text: string | null }) {
  if (!text) return null;
  return (
    <p className="whitespace-pre-line text-sm text-white/80">
      {title && <strong>{title}: </strong>}
      {text}
    </p>
  );
}
