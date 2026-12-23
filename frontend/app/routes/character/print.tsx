import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Link, Navigate, useParams } from "react-router";
import { SKILL_RULES } from "~/constants/skills";
import { ATTRIBUTE_SHORT } from "~/constants/attributes";
import { useAuth } from "~/services/auth";
import { getCharacterWithRelations, getChildren } from "~/services/resources";
import { ATTRIBUTE_LABELS, SKILL_LABELS, SKILL_NAMES } from "~/types/character";
import type {
  Ability,
  Attack,
  AttributeKey,
  CharacterWithRelations,
  Item,
  Ritual,
} from "~/types/character";
import { completeOp2 } from "~/lib/op2";
import { OP2_ATTRIBUTES, OP2_ERAS, OP2_PROFILES, op2SkillLabel, op2SkillsOf } from "~/types/op2";
import type { Op2Attribute } from "~/types/op2";

type Sheet = {
  character: CharacterWithRelations;
  attacks: Attack[];
  abilities: Ability[];
  rituals: Ritual[];
  items: Item[];
};

type Fact = [label: string, value: string | number | null | undefined];

// Ficha em papel: o navegador salva como PDF pela janela de impressão
export function meta() {
  return [{ title: "Ficha · C.R.I.S." }];
}

export default function PrintCharacter() {
  const { id } = useParams();
  const { user, loading } = useAuth();
  const userId = user?.id;
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id || !userId) return;
    let cancelled = false;

    async function load(characterId: string) {
      try {
        const [character, attacks, abilities, rituals, items] = await Promise.all([
          getCharacterWithRelations(characterId),
          getChildren("character_attacks", characterId),
          getChildren("character_abilities", characterId),
          getChildren("character_rituals", characterId),
          getChildren("character_items", characterId),
        ]);
        if (cancelled) return;
        if (!character) return setError("Agente não encontrado.");
        document.title = `Ficha - ${character.name}`; // vira o nome do arquivo
        setSheet({ character, attacks, abilities, rituals, items });
      } catch (err) {
        console.error("Erro ao carregar ficha:", err);
        if (!cancelled) setError("Não foi possível carregar a ficha.");
      }
    }

    void load(id);
    return () => {
      cancelled = true;
    };
  }, [id, userId]);

  if (!loading && !user) return <Navigate to="/login" replace />;

  return (
    <main className="mx-auto max-w-4xl px-6 py-8 print:max-w-none print:p-0">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 text-white print:hidden">
        <Link to={`/characters/${id}`} className="text-sm text-purple-500 hover:text-purple-400">
          ← Voltar para a ficha
        </Link>
        <p className="text-sm text-zinc-400">Na janela de impressão, escolha "Salvar como PDF".</p>
        <button
          type="button"
          disabled={!sheet}
          onClick={() => window.print()}
          className="cursor-pointer rounded-md bg-purple-600 px-5 py-2.5 text-sm font-bold hover:bg-purple-500 disabled:opacity-50"
        >
          Salvar PDF
        </button>
      </div>

      {error ? (
        <p role="alert" className="text-red-400">{error}</p>
      ) : !sheet ? (
        <p className="text-zinc-500">Carregando ficha...</p>
      ) : (
        <Paper {...sheet} />
      )}
    </main>
  );
}

function Paper({ character, attacks, abilities, rituals, items }: Sheet) {
  const op2 = character.op2 && completeOp2(character.op2);

  const identity: Fact[] = op2
    ? [
        ["Jogador", character.player_name],
        ["Perfil", op2.profile && OP2_PROFILES[op2.profile].label],
        [OP2_ERAS[op2.era].occupation, op2.occupation],
        ["Idade", op2.age],
        ["Nível", op2.level],
        ["NEX", `${character.nex}%`],
      ]
    : [
        ["Jogador", character.player_name],
        ["Origem", character.origin?.name],
        ["Classe", character.class?.name ?? "Mundano"],
        ["Trilha", character.path?.name],
        ["NEX", `${character.nex}%`],
      ];

  const attributes: Fact[] = op2
    ? (Object.keys(OP2_ATTRIBUTES) as Op2Attribute[]).map((key) => [OP2_ATTRIBUTES[key].label, `d${op2.attributes[key]}`])
    : (Object.keys(ATTRIBUTE_LABELS) as AttributeKey[]).map((key) => [ATTRIBUTE_LABELS[key], character[key]]);

  const status: Fact[] = [
    ["Vida", `${character.health_current}/${character.health_max}`],
    ["Determinação", `${character.determination_current}/${character.determination_max}`],
    ...(op2
      ? []
      : ([
          ["PD por turno", character.pd_per_turn],
          ["Defesa", character.defense],
          ["Bloqueio", character.block],
          ["Esquiva", character.dodge],
          ["Deslocamento", character.movement_meters === null ? null : `${character.movement_meters} m`],
          ["Proteção", character.protections],
          ["Resistências", character.resistances],
          ["Proficiências", character.proficiencies],
        ] as Fact[])),
  ];

  const skills: [name: string, dice: string, strong: boolean][] = op2
    ? [
        ...op2SkillsOf(op2.era).map((name): [string, string, boolean] => {
          const { die, attribute, bonus = 0 } = op2.skills[name];
          const modifier = bonus === 0 ? "" : ` ${bonus < 0 ? "−" : "+"} ${Math.abs(bonus)}`;
          return [op2SkillLabel(name, op2.era), `d${op2.attributes[attribute]} + d${die}${modifier}`, die > 4];
        }),
        ...op2.aptitudes.map(({ name, die }): [string, string, boolean] => [`Aptidão: ${name}`, `d${op2.attributes.mind} + d${die}`, die > 4]),
      ]
    : SKILL_NAMES.map((name) => {
        const { training = 0, bonus = 0 } = character.skills[name] ?? {};
        const total = training + bonus;
        return [
          SKILL_LABELS[name],
          `${ATTRIBUTE_SHORT[SKILL_RULES[name].attribute]} ${total < 0 ? "−" : "+"}${Math.abs(total)}`,
          training > 0,
        ];
      });

  return (
    <article className="space-y-6 bg-white p-8 text-sm text-black print:p-0">
      <header className="flex items-center gap-5 border-b-2 border-black pb-4">
        {character.avatar_url && (
          <img src={character.avatar_url} alt="" className="h-28 w-28 shrink-0 object-cover" />
        )}
        <div className="min-w-0 space-y-2">
          <p className="text-xs uppercase">{op2 ? "Ordem Paranormal RPG 2 (playtest)" : "Ordem Paranormal RPG"}</p>
          <h1 className="break-words text-3xl font-bold">{character.name}</h1>
          <Facts items={identity} />
        </div>
      </header>

      <section className="flex flex-wrap gap-3">
        {attributes.map(([label, value]) => (
          <div key={label} className="min-w-24 flex-1 border border-black p-2 text-center">
            <strong className="block text-2xl">{value}</strong>
            {label}
          </div>
        ))}
      </section>

      <Facts items={status} />

      <Section title="Perícias">
        <ul className="columns-2 gap-8 sm:columns-3">
          {skills.map(([name, dice, strong]) => (
            <li key={name} className={`flex justify-between border-b border-neutral-300 ${strong ? "font-bold" : ""}`}>
              <span>{name}</span>
              <span>{dice}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Ataques" hidden={attacks.length === 0}>
        {attacks.map((attack) => (
          <Entry
            key={attack.id}
            name={attack.name}
            facts={[
              ["Perícia", attack.skill && SKILL_LABELS[attack.skill]],
              ["Bônus de ataque", attack.attack_bonus || null],
              ["Dano", `${attack.damage}${attack.damage_bonus ? ` ${attack.damage_bonus < 0 ? "−" : "+"} ${Math.abs(attack.damage_bonus)}` : ""}`],
              ["Crítico", attack.critical],
              ["Tipo", attack.damage_type],
              ["Alcance", attack.range],
              ["Especial", attack.special],
            ]}
            text={attack.notes}
          />
        ))}
      </Section>

      <Section title="Habilidades" hidden={abilities.length === 0 && !character.origin}>
        {character.origin && (
          <Entry name={character.origin.power_name} facts={[["Categoria", "origem"]]} text={character.origin.power_description} />
        )}
        {abilities.map((ability) => (
          <Entry key={ability.id} name={ability.name} facts={[["Categoria", op2 ? null : ability.category], ["Custo", ability.cost]]} text={ability.description} />
        ))}
      </Section>

      <Section title="Rituais" hidden={rituals.length === 0}>
        {rituals.map((ritual) => (
          <Entry
            key={ritual.id}
            name={ritual.name}
            facts={[
              ["Elemento", ritual.element],
              ["Círculo", ritual.circle],
              ["Custo", ritual.cost],
              ["Execução", ritual.execution],
              ["Alcance", ritual.range],
              ["Alvo", ritual.target],
              ["Área", ritual.area],
              ["Duração", ritual.duration],
              ["Resistência", ritual.resistance],
            ]}
            text={[
              ritual.description,
              ritual.discente && `Discente: ${ritual.discente}`,
              ritual.verdadeiro && `Verdadeiro: ${ritual.verdadeiro}`,
            ].filter(Boolean).join("\n\n")}
          />
        ))}
      </Section>

      <Section title={op2 ? "Equipamentos" : "Inventário"} hidden={items.length === 0}>
        {items.map((item) => (
          <Entry
            key={item.id}
            name={item.quantity === 1 ? item.name : `${item.name} ×${item.quantity}`}
            facts={op2 ? [] : [["Categoria", item.category], ["Espaço", item.space], ["Equipado", item.equipped ? "Sim" : null]]}
            text={item.description}
          />
        ))}
      </Section>

      <Section title="Laços" hidden={!op2?.relationships.length}>
        {op2?.relationships.map((item) => (
          <Entry key={item.id} name={item.name} facts={[["Grau", item.grade], ["Bônus", item.bonus || null]]} text={null} />
        ))}
      </Section>

      {(
        [
          ["Aparência", character.appearance],
          ["Personalidade", character.personality],
          ["Histórico", character.history],
          ["Objetivo", character.objective],
          ["Anotações", character.notes],
        ] as const
      ).map(([title, text]) => (
        <Section key={title} title={title} hidden={!text}>
          <p className="whitespace-pre-line break-words">{text}</p>
        </Section>
      ))}
    </article>
  );
}

function Section({ title, hidden, children }: { title: string; hidden?: boolean; children: ReactNode }) {
  if (hidden) return null;
  return (
    <section className="space-y-3">
      <h2 className="break-after-avoid border-b border-black text-lg font-bold">{title}</h2>
      {children}
    </section>
  );
}

function Entry({ name, facts, text }: { name: string; facts: Fact[]; text: string | null }) {
  return (
    <div className="space-y-1">
      <h3 className="break-after-avoid font-bold">{name}</h3>
      <Facts items={facts} />
      {text && <p className="whitespace-pre-line break-words">{text}</p>}
    </div>
  );
}

function Facts({ items }: { items: Fact[] }) {
  return (
    <dl className="flex flex-wrap gap-x-4 gap-y-1">
      {items.map(
        ([label, value]) =>
          value !== null && value !== undefined && value !== "" && (
            <div key={label} className="flex gap-1">
              <dt className="font-bold">{label}:</dt>
              <dd>{value}</dd>
            </div>
          ),
      )}
    </dl>
  );
}
