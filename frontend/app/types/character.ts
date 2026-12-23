import type { Op2Data } from "./op2";

// ---------- Perícias ----------
export const SKILL_NAMES = [
  "acrobacia", "adestramento", "artes", "atletismo", "atualidades", "ciencias",
  "crime", "diplomacia", "enganacao", "fortitude", "furtividade", "iniciativa",
  "intimidacao", "intuicao", "investigacao", "luta", "medicina", "ocultismo",
  "percepcao", "pilotagem", "pontaria", "profissao", "reflexos", "religiao",
  "sobrevivencia", "tatica", "tecnologia", "vontade",
] as const;

export type SkillName = (typeof SKILL_NAMES)[number];

export type Training = 0 | 5 | 10 | 15;

export type Skill = {
  training: Training; // coluna "Treino"
  bonus: number;      // coluna "Outros"
};

export type Skills = Record<SkillName, Skill>;

export const SKILL_LABELS: Record<SkillName, string> = {
  acrobacia: "Acrobacia",
  adestramento: "Adestramento",
  artes: "Artes",
  atletismo: "Atletismo",
  atualidades: "Atualidades",
  ciencias: "Ciências",
  crime: "Crime",
  diplomacia: "Diplomacia",
  enganacao: "Enganação",
  fortitude: "Fortitude",
  furtividade: "Furtividade",
  iniciativa: "Iniciativa",
  intimidacao: "Intimidação",
  intuicao: "Intuição",
  investigacao: "Investigação",
  luta: "Luta",
  medicina: "Medicina",
  ocultismo: "Ocultismo",
  percepcao: "Percepção",
  pilotagem: "Pilotagem",
  pontaria: "Pontaria",
  profissao: "Profissão",
  reflexos: "Reflexos",
  religiao: "Religião",
  sobrevivencia: "Sobrevivência",
  tatica: "Tática",
  tecnologia: "Tecnologia",
  vontade: "Vontade",
};

export function formatSkills(skills: SkillName[]): string {
  const names = skills.map((s) => SKILL_LABELS[s] ?? s);
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} e ${names[names.length - 1]}`;
}

// ---------- Atributos ----------
export type Attribute = {
    strength: number;
    agility: number;
    intellect: number;
    presence: number;
    vigor: number;
}

// ---------- Personagem ----------
export type Character = {
  id: string;
  user_id: string;

  // Identificação
  name: string;
  player_name: string | null;
  avatar_url: string | null;
  origin_id: string | null;
  class_id: string | null;   // nulo = Mundano
  path_id: string | null;    // trilha escolhida
  campaign: string | null;

  // Sistema
  system: string;
  ruleset: string;

  // Atributos
  strength: number;
  agility: number;
  intellect: number;
  presence: number;
  vigor: number;

  // Progressão e deslocamento
  nex: number;
  pd_per_turn: number;
  movement_meters: number | null;
  movement_squares: number | null;

  // Vida e determinação
  health_current: number;
  health_max: number;
  determination_current: number;
  determination_max: number;

  // Defesa
  defense_equipment: number;
  defense_bonus: number;
  defense: number | null; // gerada pelo banco, somente leitura
  block: number;
  dodge: number;          // remova se apagar a coluna

  // Texto livre
  protections: string | null;
  resistances: string | null;
  proficiencies: string | null;

  // Descrição e inventário
  appearance: string | null;
  personality: string | null;
  history: string | null;
  objective: string | null;
  notes: string | null;
  patent: string | null;
  credit_level: string | null;
  prestige_points: number;

  skills: Skills;
  op2?: Op2Data | null; // preenchido = ficha de Ordem 2 (ver supabase/ordem2.sql)

  created_at: string;
  updated_at: string;
};

// Personagem na lista de agentes, com o nome da classe e da trilha
export type CharacterListItem = Character & {
  class: { name: string } | null;
  path: { name: string } | null;
};

// Personagem na ficha, com origem, classe e trilha embutidas
export type CharacterWithRelations = Character & {
  origin: Origin | null;
  class: Class | null;
  path: ClassPath | null;
};

// ---------- Insert / Update ----------
type CharacterRequired = "name" | "strength" | "agility" | "intellect" | "presence" | "vigor";
type CharacterReadOnly = "id" | "user_id" | "defense" | "created_at" | "updated_at";

export type CharacterInsert = Pick<Character, CharacterRequired> &
  Partial<Omit<Character, CharacterRequired | CharacterReadOnly>>;

export type CharacterUpdate = Partial<Omit<Character, CharacterReadOnly>>;

type OriginReadOnly = "id" | "created_at" | "updated_at";

export type OriginInsert = Omit<Origin, OriginReadOnly> &
  Partial<Pick<Origin, "description" | "power_description">>;

export type OriginUpdate = Partial<Omit<Origin, OriginReadOnly>>;
// ---------- Tabelas filhas ----------
type ChildBase = {
  id: string;
  character_id: string;
  position: number;
  created_at: string;
  updated_at: string;
};

export type Origin = {
  id: string;
  name: string;
  description: string;
  trained_skills: SkillName[];
  power_name: string;
  power_description: string;
  created_at: string;
  updated_at: string;
};

export type Attack = ChildBase & {
  name: string;
  damage: string;
  critical: string;
  skill: "luta" | "pontaria" | null;
  attack_bonus: number;
  damage_bonus: number;
  damage_type: string | null;
  range: string | null;
  special: string | null;
  notes: string | null;
};

export type Ability = ChildBase & {
  name: string;
  category: "classe" | "trilha" | "origem" | "poder" | "paranormal" | "outro";
  cost: string | null;
  description: string | null;
};

export type Element = "sangue" | "morte" | "conhecimento" | "energia" | "medo";

export type Ritual = ChildBase & {
  name: string;
  element: Element;
  circle: 1 | 2 | 3 | 4;
  execution: string | null;
  range: string | null;
  target: string | null;
  area: string | null;
  duration: string | null;
  resistance: string | null;
  cost: string | null;
  description: string | null;
  discente: string | null;
  verdadeiro: string | null;
};

export type Item = ChildBase & {
  name: string;
  category: "0" | "I" | "II" | "III" | "IV";
  space: number;
  quantity: number;
  equipped: boolean;
  description: string | null;
};

// Tabelas filhas editáveis na ficha
export type ChildTables = {
  character_attacks: Attack;
  character_abilities: Ability;
  character_rituals: Ritual;
  character_items: Item;
};
export type ChildTable = keyof ChildTables;
export type ChildRow<T extends ChildTable> = ChildTables[T];
export type ChildValues = Record<string, unknown>;

// ---------- Dados de regras: classes ----------
export type AttributeKey = keyof Attribute;

export const ATTRIBUTE_LABELS: Record<AttributeKey, string> = {
  strength: "Força",
  agility: "Agilidade",
  intellect: "Intelecto",
  presence: "Presença",
  vigor: "Vigor",
};

export type Class = {
  id: string;
  name: string;
  description: string;
  famous_characters: string | null;
  sort_order: number;

  // Características
  hp_base: number;
  hp_attribute: AttributeKey | null;
  hp_per_nex: number;
  effort_base: number;
  effort_attribute: AttributeKey | null;
  effort_per_nex: number;
  sanity_base: number;
  sanity_per_nex: number;
  trained_skills_base: number;
  trained_skills_attribute: AttributeKey | null;
  proficiencies: string | null;

  created_at: string;
  updated_at: string;
};

export type ClassInsert = Omit<Class, "id" | "sort_order" | "created_at" | "updated_at">;

export type ClassProgression = {
  id: string;
  class_id: string;
  nex: number;
  gains: string;
};

export type ClassAbility = {
  id: string;
  class_id: string;
  name: string;
  description: string;
  position: number;
};

export type ClassPower = {
  id: string;
  class_id: string;
  name: string;
  description: string;
  prerequisite: string | null;
  position: number;
};

export type ClassPathAbility = {
  id: string;
  path_id: string;
  nex: number;
  name: string;
  description: string;
};

export type ClassPath = {
  id: string;
  class_id: string;
  name: string;
  description: string;
  requirement: string | null;
  position: number;
};

// Resultado do select com os relacionamentos embutidos
export type ClassWithDetails = Class & {
  progression: ClassProgression[];
  abilities: ClassAbility[];
  powers: ClassPower[];
  paths: (ClassPath & { abilities: ClassPathAbility[] })[];
};

// Cadastro completo; a posição segue a ordem das listas
export type ClassWithDetailsInsert = ClassInsert & {
  progression: Pick<ClassProgression, "nex" | "gains">[];
  abilities: Pick<ClassAbility, "name" | "description">[];
  powers: Pick<ClassPower, "name" | "description" | "prerequisite">[];
  paths: (Pick<ClassPath, "name" | "description" | "requirement"> & {
    abilities: Pick<ClassPathAbility, "nex" | "name" | "description">[];
  })[];
};

// Escolha na etapa "Classe": uma classe ou Mundano (sem classe)
export type ClassChoice = Class | "mundano";