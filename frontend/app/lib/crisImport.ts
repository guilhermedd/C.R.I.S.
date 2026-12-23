import { SKILL_RULES } from "~/constants/skills";
import { rollExpression } from "~/lib/dice";
import { attributeIncreaseName, pendingChoices } from "~/lib/progression";
import { NEX_LEVELS, ruleValues } from "~/lib/rules";
import type { CrisDocument } from "~/services/cris";
import { ATTRIBUTE_LABELS, SKILL_LABELS, SKILL_NAMES } from "~/types/character";
import type {
  Ability,
  Attack,
  Attribute,
  AttributeKey,
  CharacterInsert,
  CharacterWithRelations,
  ClassWithDetails,
  Element,
  Item,
  Origin,
  Ritual,
  SkillName,
  Skills,
  Training,
} from "~/types/character";

// Converte uma ficha do C.R.I.S. para o formato deste site.
// Regra principal: o que não tem campo equivalente vai para as Anotações, nunca some.

type New<T> = Omit<T, "id" | "character_id" | "position" | "created_at" | "updated_at">;

export type ImportedSheet = {
  character: CharacterInsert;
  attacks: New<Attack>[];
  abilities: New<Ability>[];
  rituals: New<Ritual>[];
  items: New<Item>[];
  photoUrl: string;
  unmapped: string[];
};

/* ---------- Leitura tolerante ---------- */

type Data = Record<string, unknown>;

const isData = (value: unknown): value is Data =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const data = (value: unknown): Data => (isData(value) ? value : {});
const rows = (value: unknown): Data[] => (Array.isArray(value) ? value.filter(isData) : []);

const text = (value: unknown): string =>
  typeof value === "string" ? value.trim() : typeof value === "number" ? String(value) : "";

function number(value: unknown, fallback = 0): number {
  const parsed = typeof value === "number" ? value : Number.parseFloat(text(value));
  return Number.isFinite(parsed) ? parsed : fallback;
}

const integer = (value: unknown, min: number, max: number, fallback = 0) =>
  Math.min(max, Math.max(min, Math.round(number(value, fallback))));

const normalize = (value: string) =>
  value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

const ENTITIES: Record<string, string> = {
  nbsp: " ", lt: "<", gt: ">", quot: '"', apos: "'", amp: "&",
};

// As descrições do C.R.I.S. são HTML; aqui elas viram texto simples
export function htmlToText(html: string): string {
  return html
    .replace(/<\s*br\s*\/?>/gi, "\n")
    .replace(/<\/\s*(p|div|li|h[1-6])\s*>/gi, "\n")
    .replace(/<li[^>]*>/gi, "• ")
    .replace(/<\/?[a-z][^>]*>/gi, "")
    .replace(/&#(\d+);/g, (whole, code: string) =>
      Number(code) <= 0x10ffff ? String.fromCodePoint(Number(code)) : whole,
    )
    .replace(/&(nbsp|lt|gt|quot|apos|amp);/g, (_, name: string) => ENTITIES[name])
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

const richText = (value: unknown) => htmlToText(text(value));
const isBlank = (value: string) => value === "" || value === "-";
const orNull = (value: unknown) => (isBlank(text(value)) ? null : text(value));

const facts = (pairs: [label: string, value: string][]) =>
  pairs
    .filter(([, value]) => !isBlank(value))
    .map(([label, value]) => `${label}: ${value}`)
    .join(" · ");

const paragraphs = (...parts: string[]) => parts.filter(Boolean).join("\n\n");

/* ---------- Resumo para a lista de seleção ---------- */

export const crisSummary = (doc: CrisDocument) => ({
  id: doc.id,
  name: text(doc.name) || "Agente sem nome",
  player: text(doc.player),
  className: text(doc.className) || "Sem classe",
  nex: text(doc.nex) || "0%",
  photoUrl: text(doc.sheetPictureURL),
});

/* ---------- Partes da ficha ---------- */

const ATTRIBUTE_KEYS: Record<AttributeKey, string> = {
  strength: "str", agility: "dex", intellect: "int", presence: "pre", vigor: "con",
};
const ATTRIBUTE_BY_CODE: Record<string, AttributeKey> = {
  FOR: "strength", AGI: "agility", INT: "intellect", PRE: "presence", VIG: "vigor",
};
const TRAININGS: Training[] = [0, 5, 10, 15];

function parseNex(value: unknown): number {
  const nex = Number.parseInt(text(value), 10);
  if (!Number.isFinite(nex) || nex <= 0) return 0;
  return NEX_LEVELS.find((level) => level >= nex) ?? 99;
}

function convertAttributes(value: unknown, notes: string[]): Attribute {
  const source = data(value);
  return Object.fromEntries(
    (Object.keys(ATTRIBUTE_KEYS) as AttributeKey[]).map((key) => {
      const original = number(source[ATTRIBUTE_KEYS[key]], 1);
      const accepted = integer(original, 0, 10);
      if (accepted !== original) notes.push(`${ATTRIBUTE_LABELS[key]} no C.R.I.S.: ${original}`);
      return [key, accepted];
    }),
  ) as Attribute;
}

function convertSkills(value: unknown, notes: string[]): Skills {
  const skills = Object.fromEntries(
    SKILL_NAMES.map((name) => [name, { training: 0, bonus: 0 }]),
  ) as Skills;
  const used = new Set<SkillName>();

  for (const row of rows(value)) {
    const label = text(row.name);
    const degree = number(row.trainingDegree);
    const other = integer(row.otherBonus, -999, 999);
    const name = SKILL_NAMES.find((skill) => {
      const known = normalize(SKILL_LABELS[skill]);
      // "Profissão (Médico)" também é Profissão
      return normalize(label) === known || (skill === "profissao" && normalize(label).startsWith(known));
    });

    if (!name || used.has(name)) {
      if (label) {
        const attribute = text(row.attribute);
        notes.push(`Perícia "${label}"${attribute && ` (${attribute})`}: treino ${degree}, outros ${other}`);
      }
      continue;
    }

    used.add(name);
    const training = TRAININGS.filter((step) => step <= degree).at(-1) ?? 0;
    // O que passar de um grau conhecido continua valendo como bônus
    skills[name] = { training, bonus: integer(other + degree - training, -99, 99) };

    if (normalize(label) !== normalize(SKILL_LABELS[name])) notes.push(`Perícia ${SKILL_LABELS[name]}: ${label}`);
    const attribute = ATTRIBUTE_BY_CODE[text(row.attribute).toUpperCase()];
    if (attribute && attribute !== SKILL_RULES[name].attribute) {
      notes.push(`Perícia ${SKILL_LABELS[name]} usava ${ATTRIBUTE_LABELS[attribute]} no C.R.I.S.`);
    }
  }
  return skills;
}

const ATTACK_SKILLS: Record<string, "luta" | "pontaria"> = { luta: "luta", pontaria: "pontaria" };

function convertAttack(row: Data, attributes: Attribute): New<Attack> {
  const special: string[] = [];
  const base = text(row.damage);
  let damage = base || "0";

  const extras = [
    { value: text(row.extraDamage), type: "" },
    ...rows(row.aditionalDamage).map((extra) => ({ value: text(extra.value), type: text(extra.damageType) })),
  ].filter(({ value }) => !isBlank(value) && value !== "0");

  for (const { value, type } of extras) {
    const label = `${value}${isBlank(type) ? "" : ` (${type})`}`;
    const joined = `${damage}${/^[+-]/.test(value) ? "" : "+"}${value}`;
    if (rollExpression("", joined)) {
      damage = joined;
      special.push(`O dano inclui ${label} de dano extra`);
    } else {
      special.push(`Dano extra: ${label}`);
    }
  }

  // No C.R.I.S. o atributo entra no dano na hora de rolar; aqui ele vira um bônus fixo
  const attribute = (Object.keys(ATTRIBUTE_LABELS) as AttributeKey[]).find(
    (key) => normalize(ATTRIBUTE_LABELS[key]) === normalize(text(row.damageAttribute)),
  );
  if (attribute) special.push(`O bônus de dano é a ${ATTRIBUTE_LABELS[attribute]}`);

  const skill = ATTACK_SKILLS[normalize(text(row.skillUsed))] ?? null;
  if (!skill && !isBlank(text(row.skillUsed))) special.push(`Usava a perícia ${text(row.skillUsed)}`);

  const margin = number(row.criticalRange, 20);
  const multiplier = `x${number(row.criticalMult, 2)}`;

  return {
    name: text(row.name) || "Ataque",
    damage,
    critical: margin < 20 ? `${margin}/${multiplier}` : multiplier,
    skill,
    attack_bonus: integer(row.attackBonus, -999, 999),
    damage_bonus: attribute ? attributes[attribute] : 0,
    damage_type: orNull(row.damageType),
    range: orNull(row.range),
    special: special.join(". ") || null,
    notes: richText(row.description) || null,
  };
}

function abilityCategory(
  name: string,
  cls: ClassWithDetails | null,
  origin: Origin | null,
): Ability["category"] {
  const is = (other: { name: string }) => normalize(other.name) === normalize(name);
  if (origin && normalize(origin.power_name) === normalize(name)) return "origem";
  if (cls?.powers.some(is)) return "poder";
  if (cls?.paths.some((path) => path.abilities.some(is))) return "trilha";
  if (cls?.abilities.some(is)) return "classe";
  return "outro";
}

const ELEMENTS: Element[] = ["sangue", "morte", "conhecimento", "energia", "medo"];

function convertRitual(row: Data): New<Ritual> {
  const element = ELEMENTS.find((known) => known === normalize(text(row.element)));
  const known = new Set([
    "id", "name", "element", "circle", "execution", "range", "target", "area", "duration",
    "resistance", "description", "pictureURL", "pictureFullPath",
  ]);
  // Dados do ritual (normal, discente, verdadeiro) e outros campos simples
  const extra = Object.entries(row).filter(
    ([key, value]) => !known.has(key) && !/id$/i.test(key) && text(value) !== "",
  );

  return {
    name: text(row.name) || "Ritual",
    element: element ?? "conhecimento",
    circle: integer(row.circle, 1, 4, 1) as Ritual["circle"],
    execution: orNull(row.execution),
    range: orNull(row.range),
    target: orNull(row.target),
    area: orNull(row.area),
    duration: orNull(row.duration),
    resistance: orNull(row.resistance),
    cost: null,
    description: paragraphs(
      element ? "" : facts([["Elemento no C.R.I.S.", text(row.element)]]),
      richText(row.description),
      facts(extra.map(([key, value]) => [key, richText(value)])),
    ),
    discente: null,
    verdadeiro: null,
  };
}

const CATEGORIES: Item["category"][] = ["0", "I", "II", "III", "IV"];

function convertItem(row: Data): New<Item> {
  const raw = text(row.category).toUpperCase();
  const category = CATEGORIES.find((c) => c === raw) ?? CATEGORIES[Number(raw)] ?? "0";
  const weapon = !isBlank(text(row.damage));

  return {
    name: text(row.name) || "Item",
    category,
    space: Math.max(0, number(row.slots)),
    quantity: Math.max(0, Math.round(number(row.quantity, 1))),
    equipped: row.equipped === true,
    description: paragraphs(
      facts([
        ["Tipo", text(row.type)],
        ["Proficiência", text(row.proficiencie)],
        ["Empunhadura", text(row.handling)],
        ["Dano", text(row.damage)],
        ["Dano secundário", text(row.secondaryDamage)],
        ["Tipo de dano", text(row.damageType)],
        ["Crítico", weapon ? `${number(row.criticalRange, 20)}/x${number(row.criticalMult, 2)}` : ""],
        ["Alcance", text(row.range)],
        ["Munição", text(row.ammunitionName)],
        ["Defesa", text(row.defense)],
      ]),
      richText(row.description),
    ),
  };
}

function convertResistances(doc: CrisDocument): string {
  const names = (value: unknown) =>
    Array.isArray(value) ? value.map(text).filter(Boolean).join(", ") : "";
  const values = Object.entries(data(doc.resistencias))
    .filter(([, value]) => number(value) !== 0)
    .map(([type, value]) => `${type} ${text(value)}`)
    .join(", ");

  return [
    text(doc.resistances),
    values,
    names(doc.imunidades) && `Imune: ${names(doc.imunidades)}`,
    names(doc.vulnerabilidades) && `Vulnerável: ${names(doc.vulnerabilidades)}`,
  ].filter(Boolean).join("; ");
}

/* ---------- Ficha completa ---------- */

export function convertCrisSheet(
  doc: CrisDocument,
  classes: ClassWithDetails[],
  origins: Origin[],
): ImportedSheet {
  const unmapped: string[] = [];
  const className = text(doc.className);
  const originName = text(doc.backgroundName);
  const same = (name: string) => (row: { name: string }) => normalize(row.name) === normalize(name);

  const cls = classes.find(same(className)) ?? null;
  const origin = origins.find(same(originName)) ?? null;
  if (!cls && className && normalize(className) !== "mundano") unmapped.push(`Classe: ${className}`);
  if (!origin && originName) unmapped.push(`Origem: ${originName}`);

  const attributes = convertAttributes(doc.attributes, unmapped);
  const skills = convertSkills(doc.skills, unmapped);
  const nex = parseNex(doc.nex);
  if (doc.isNexLevelOn === true) {
    unmapped.push(`Nível e NEX separados no C.R.I.S.: NEX ${text(doc.nexString) || "não informado"}`);
  }

  // As habilidades de trilha registradas dizem qual é a trilha
  const powers = rows(doc.powers).filter((row) => text(row.name) || text(row.description));
  const path = cls?.paths.find((candidate) =>
    candidate.abilities.some((ability) => powers.some((row) => same(text(row.name))(ability))),
  );

  // Este site usa determinação (PD). Sem a regra de PD ligada, entram os pontos de esforço.
  const usesPd = doc.isPdOn === true;
  const determinationMax = integer(usesPd ? doc.maxPd : doc.maxPe, 0, 9999);
  const determination = integer(usesPd ? doc.currentPd : doc.currentPe, 0, 9999);
  if (!usesPd) {
    unmapped.push("A Determinação veio dos Pontos de Esforço");
    unmapped.push(`Sanidade: ${number(doc.currentSan)}/${number(doc.maxSan)}`);
  }

  const limits = data(doc.itemsLimit);
  for (const [label, value] of [
    ["Patente", text(doc.patent)],
    ["Pontos de prestígio", number(doc.prestigePoints) ? text(doc.prestigePoints) : ""],
    ["Limite de crédito", text(doc.creditsLimit)],
    ["Limite de itens", facts(["I", "II", "III", "IV"].map((c) => [c, text(limits[c])]))],
    ["Carga", number(doc.maxLoad) ? `${number(doc.currentLoad)}/${number(doc.maxLoad)}` : ""],
    ["DT de rituais", number(doc.ritualsDc) ? text(doc.ritualsDc) : ""],
  ]) {
    if (value) unmapped.push(`${label}: ${value}`);
  }

  const defense = {
    defense_equipment: integer(doc.protectionDefense, -999, 999),
    defense_bonus: integer(doc.bonusDefense, -999, 999),
  };
  const rules = ruleValues({ ...attributes, ...defense, nex, skills, class: cls });
  const isSet = (value: unknown) => value !== null && value !== undefined && value !== "";
  const meters = Math.max(0, number(doc.movement, 9));
  const description = data(doc.description);

  const abilities: New<Ability>[] = powers.map((row) => ({
    name: text(row.name) || "Habilidade",
    category: abilityCategory(text(row.name), cls, origin),
    cost: "",
    description: richText(row.description),
  }));

  const character: CharacterInsert = {
    ...attributes,
    ...defense,
    name: (text(doc.name) || "Agente sem nome").slice(0, 100),
    player_name: text(doc.player),
    class_id: cls?.id ?? null,
    path_id: path?.id ?? null,
    origin_id: origin?.id ?? null,
    nex: cls ? Math.max(nex, NEX_LEVELS[0]) : nex,
    pd_per_turn: integer(doc.peTurn, 0, 999, rules.pd_per_turn),
    movement_meters: meters,
    movement_squares: Math.round((meters / 1.5) * 100) / 100,
    health_max: integer(doc.maxPv, 0, 9999),
    health_current: integer(doc.currentPv, 0, 9999),
    determination_max: determinationMax,
    determination_current: determination,
    block: isSet(doc.block) ? integer(doc.block, -999, 999) : rules.block,
    dodge: isSet(doc.evade) ? integer(doc.evade, -999, 999) : rules.dodge,
    protections: text(doc.currentProtection),
    resistances: convertResistances(doc),
    proficiencies: richText(doc.proficiencies),
    appearance: richText(description.physical),
    personality: richText(description.personal),
    history: richText(description.history),
    objective: richText(description.goal),
    skills,
  };

  // Os aumentos de atributo já estão nos valores; sem este registro a ficha os pediria de novo
  if (cls) {
    const pending = pendingChoices(cls, character as CharacterWithRelations, []);
    for (const level of pending.attributes) {
      abilities.push({
        name: attributeIncreaseName(level),
        category: "classe",
        cost: "",
        description: "Já incluído nos atributos importados do C.R.I.S.",
      });
    }
  }

  character.notes = paragraphs(
    richText(description.anotation),
    unmapped.length > 0
      ? `--- Importado do C.R.I.S.: sem campo próprio na ficha ---\n${unmapped.map((line) => `• ${line}`).join("\n")}`
      : "",
  );

  return {
    character,
    attacks: rows(doc.attacks).map((row) => convertAttack(row, attributes)),
    abilities,
    rituals: rows(doc.rituals).map(convertRitual),
    items: rows(doc.inventory).map(convertItem),
    photoUrl: text(doc.sheetPictureURL),
    unmapped,
  };
}
