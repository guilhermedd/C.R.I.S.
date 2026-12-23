// Ordem Paranormal RPG 2 (playtest). Os dados ficam na coluna characters.op2.

export const DICE = [4, 6, 8, 10, 12, 20] as const; // d20 só em capacidades excepcionais
export type Die = (typeof DICE)[number];

export const OP2_ATTRIBUTES = {
  physical: { label: "Físico", description: "Força, resistência e corpo", color: "text-rose-400" },
  mind: { label: "Mente", description: "Raciocínio, percepção e conhecimento", color: "text-sky-400" },
  emotion: { label: "Emoção", description: "Instinto, presença e controle emocional", color: "text-amber-300" },
} as const;
export type Op2Attribute = keyof typeof OP2_ATTRIBUTES;
export const ATTRIBUTE_KEYS = Object.keys(OP2_ATTRIBUTES) as Op2Attribute[];

// As duas ambientações do playtest. Mudam só as perícias que aparecem e alguns nomes.
export const OP2_ERAS = {
  moderno: { label: "Moderno", occupation: "Ocupação" },
  vigilia: { label: "Contos da Vigília", occupation: "Vocação" },
} as const;
export type Op2Era = keyof typeof OP2_ERAS;

type SkillRule = { label: string; attribute: Op2Attribute; era?: Op2Era; vigilia?: string };

// O atributo é o sugerido pelas regras; o mestre pode pedir outro, então a ficha deixa trocar.
// Aptidão não está aqui: é uma lista de campos (ver OP2_APTITUDES).
export const OP2_SKILLS = {
  acrobacia: { label: "Acrobacia", attribute: "physical" },
  animais: { label: "Animais", attribute: "emotion", era: "vigilia" },
  atletismo: { label: "Atletismo", attribute: "physical" },
  crime: { label: "Crime", attribute: "physical" },
  disciplina: { label: "Disciplina", attribute: "emotion" },
  enganacao: { label: "Enganação", attribute: "emotion" },
  furtividade: { label: "Furtividade", attribute: "physical" },
  intimidacao: { label: "Intimidar", attribute: "emotion" },
  intuicao: { label: "Intuição", attribute: "emotion" },
  luta: { label: "Luta", attribute: "physical" },
  maquinas: { label: "Máquinas", attribute: "mind", era: "moderno" },
  medicina: { label: "Medicina", attribute: "mind" },
  ocultismo: { label: "Ocultismo", attribute: "mind" },
  oficio: { label: "Ofício", attribute: "mind", era: "vigilia" },
  percepcao: { label: "Percepção", attribute: "mind" },
  persuasao: { label: "Persuasão", attribute: "emotion" },
  pesquisa: { label: "Pesquisar", attribute: "mind", vigilia: "Inspecionar" },
  pontaria: { label: "Pontaria", attribute: "physical" },
  sobrevivencia: { label: "Sobrevivência", attribute: "mind" },
  tecnologia: { label: "Tecnologia", attribute: "mind", era: "moderno" },
  vigor: { label: "Vigor", attribute: "physical" },
} as const satisfies Record<string, SkillRule>;
export type Op2SkillName = keyof typeof OP2_SKILLS;

const skillRule = (name: Op2SkillName): SkillRule => OP2_SKILLS[name];

export const op2SkillLabel = (name: Op2SkillName, era: Op2Era) =>
  (era === "vigilia" && skillRule(name).vigilia) || skillRule(name).label;

export const op2SkillsOf = (era: Op2Era) =>
  OP2_SKILL_NAMES.filter((name) => (skillRule(name).era ?? era) === era);

export const OP2_APTITUDES: Record<Op2Era, string[]> = {
  moderno: ["Artes", "Atualidades", "Burocracia", "Exatas", "Humanas", "Tática"],
  vigilia: ["Artes", "Erudição", "Folclore", "Guerra", "Nobreza", "Religião"],
};
export const OP2_SKILL_NAMES = Object.keys(OP2_SKILLS) as Op2SkillName[];

export const OP2_PROFILES = {
  executor: {
    label: "Executor",
    description: "Age primeiro e pensa depois. Se falhar, insiste até conseguir.",
    border: "border-orange-700",
    background: "bg-orange-700",
  },
  analista: {
    label: "Analista",
    description: "Observa, entende e se prepara. Demora a agir, mas age com precisão.",
    border: "border-cyan-700",
    background: "bg-cyan-700",
  },
  vigilante: {
    label: "Vigilante",
    description: "Está sempre atento e aproveita as brechas. Improvisa bem sob pressão.",
    border: "border-green-700",
    background: "bg-green-700",
  },
} as const;
export type Op2Profile = keyof typeof OP2_PROFILES;

export type Op2Skill = { die: Die; attribute: Op2Attribute; bonus?: number };
export type Op2Aptitude = { name: string; die: Die };

export type Op2Relationship = {
  id: string;
  name: string;
  grade: number; // 0 = neutro, sem dado
  bonus: string; // segue o grau: "", "1d6", "1d8" ou "1d12"
  used: boolean; // uma vez por missão
};

export type Op2Data = {
  version: 1;
  attributes: Record<Op2Attribute, Die>;
  skills: Record<Op2SkillName, Op2Skill>;
  profile: Op2Profile | null;
  occupation: string;
  age: string;
  level: number;
  relationships: Op2Relationship[];
  era: Op2Era;
  aptitudes: Op2Aptitude[];
  armor: number; // pontos de armadura restantes
  scene: Op2Scene;
};

// O que vale só até o fim da cena
export type Op2Scene = {
  attributes: Record<Op2Attribute, number>; // passos somados a cada atributo
  skills: Partial<Record<Op2SkillName, number>>; // passos somados a cada perícia
  injuryTests: number;
  traumaTests: number;
  dread: Die | null; // dado de pavor
  impulse: number; // Ímpeto do Executor
  insight: number; // marcadores de Análise do Analista
};
