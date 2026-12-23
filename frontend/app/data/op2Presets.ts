import { emptyOp2 } from "~/lib/op2";
import { OP2_ABILITIES } from "~/data/op2Catalog";
import type { ChildValues } from "~/types/character";
import { OP2_APTITUDES } from "~/types/op2";
import type { Die, Op2Attribute, Op2Data, Op2Profile, Op2SkillName } from "~/types/op2";

// Personagens prontos de Contos da Vigília, com os números das fichas 1.1 do playtest.
// Os textos são resumos nossos.

type Weapon = [name: string, skill: "luta" | "pontaria", modifier: number, notes?: string, pair?: number];
type Gear = [name: string, description?: string];
type Bond = [name: string, grade: 0 | 1 | 2 | 3, feeling: string];

export type Op2Preset = {
  name: string;
  subtitle: string;
  profile: Op2Profile;
  occupation: string;
  level: number;
  age: string;
  attributes: Record<Op2Attribute, Die>;
  health: number;
  determination: number;
  skills: Partial<Record<Op2SkillName, Die>>; // o resto é d4
  aptitudes?: Record<string, Die>;
  armor?: number;
  abilities: string[]; // nomes em OP2_ABILITIES
  weapons: Weapon[];
  gear?: Gear[];
  bonds: Bond[];
};

export const OP2_PRESETS: Op2Preset[] = [
  {
    name: "Rhiona Mac Tuirenn", subtitle: "Forja o ferro da vila", profile: "analista", occupation: "Ferreira", level: 3, age: "23",
    attributes: { physical: 10, mind: 6, emotion: 6 }, health: 22, determination: 12,
    skills: { atletismo: 8, disciplina: 6, luta: 10, oficio: 8, percepcao: 6, persuasao: 6, vigor: 8 },
    abilities: ["Análise", "Leitura de Combate", "Segredo do Aço"],
    weapons: [["Martelo de forja", "luta", 3]],
    gear: [["Tenaz de ferreiro"]],
    bonds: [["Rowan", 1, "confiança"], ["Muirenn", 0, "neutro"], ["Cavan", 2, "amizade"], ["Malik", 1, "admiração"], ["Sira", 0, "neutro"], ["Sorcha", 1, "respeito"], ["Cormac", 1, "curiosidade"]],
  },
  {
    name: "Rowan Lobo Castanho", subtitle: "Caça ao lado de um lobo", profile: "vigilante", occupation: "Adestrador", level: 3, age: "25",
    attributes: { physical: 8, mind: 8, emotion: 6 }, health: 20, determination: 12,
    skills: { animais: 8, atletismo: 6, furtividade: 6, luta: 6, medicina: 6, percepcao: 8, pontaria: 10, sobrevivencia: 8, vigor: 6 },
    abilities: ["Prontidão", "Esquiva", "Parceiro Animal"],
    weapons: [
      ["Arco curto de teixo", "pontaria", 1],
      ["Lança de javali", "luta", 2, "Sobe um passo no primeiro ataque da cena."],
    ],
    bonds: [["Rhiona", 1, "dever"], ["Muirenn", 2, "cumplicidade"], ["Cavan", 0, "neutro"], ["Malik", 0, "neutro"], ["Sira", 0, "neutro"], ["Sorcha", 0, "neutro"], ["Cormac", 1, "tranquilidade"]],
  },
  {
    name: "Muirenn da Lua Pálida", subtitle: "Cura com o que o bosque dá", profile: "executor", occupation: "Herborista", level: 3, age: "21",
    attributes: { physical: 8, mind: 8, emotion: 8 }, health: 15, determination: 17,
    skills: { atletismo: 6, disciplina: 6, pesquisa: 6, intimidacao: 6, intuicao: 6, medicina: 8, ocultismo: 8, sobrevivencia: 8, vigor: 6 },
    aptitudes: { Folclore: 8 },
    abilities: ["Ímpeto", "Arsenal de Herborista"],
    weapons: [["Faca ritualística", "luta", 0]],
    gear: [
      ["Maleta de medicamentos"],
      ["Tônico de urtiga", "Uso único. O alvo sobe Físico um passo por uma cena."],
      ["Bálsamo de confrei", "Uso único. Recupera 2d4 PV; outra pessoa precisa ficar parada na rodada."],
      ["Pote de vespas", "Uso único. Ataque à distância com Sobrevivência, dano RA +1. Se o alvo viver, perde a próxima ação."],
    ],
    bonds: [["Rhiona", 0, "neutro"], ["Rowan", 2, "amizade"], ["Cavan", 0, "neutro"], ["Malik", 0, "neutro"], ["Sira", 0, "neutro"], ["Sorcha", 0, "neutro"], ["Cormac", 0, "neutro"]],
  },
  {
    name: "Irmão Cavan", subtitle: "Do Mosteiro do Olmo Cinzento", profile: "analista", occupation: "Professor", level: 3, age: "26",
    attributes: { physical: 6, mind: 10, emotion: 6 }, health: 15, determination: 15,
    skills: { acrobacia: 6, atletismo: 10, disciplina: 8, pesquisa: 8, intuicao: 6, luta: 8, medicina: 6, ocultismo: 6, percepcao: 6, vigor: 6 },
    aptitudes: { Erudição: 6 },
    abilities: ["Análise", "Curandeiro", "Mentoria"],
    weapons: [["Porrete", "luta", 1]],
    bonds: [["Rhiona", 3, "grande afeição"], ["Rowan", 0, "neutro"], ["Muirenn", 0, "neutro"], ["Malik", 1, "admiração"], ["Sira", 0, "neutro"], ["Sorcha", 0, "neutro"], ["Cormac", 1, "discrição"]],
  },
  {
    name: "Malik ibn Qamar", subtitle: "Viaja atrás de maravilhas", profile: "executor", occupation: "Explorador", level: 3, age: "24",
    attributes: { physical: 6, mind: 6, emotion: 10 }, health: 15, determination: 19,
    skills: { atletismo: 6, disciplina: 6, pesquisa: 6, percepcao: 10, persuasao: 6, pontaria: 8, sobrevivencia: 6 },
    aptitudes: { Erudição: 8 },
    abilities: ["Ímpeto", "Ímpeto Fervilhante"],
    weapons: [["Arco composto", "pontaria", 1]],
    gear: [["Diário de viagem"]],
    bonds: [["Rhiona", 0, "neutro"], ["Rowan", 0, "neutro"], ["Muirenn", 1, "admiração"], ["Cavan", 1, "admiração"], ["Sira", 1, "curiosidade"], ["Sorcha", 0, "neutro"], ["Cormac", 1, "curiosidade"]],
  },
  {
    name: "Sira Cissé", subtitle: "Sobreviveu a um naufrágio", profile: "vigilante", occupation: "Viking", level: 3, age: "27",
    attributes: { physical: 8, mind: 6, emotion: 8 }, health: 20, determination: 12,
    skills: { acrobacia: 6, atletismo: 6, crime: 8, furtividade: 10, luta: 8, percepcao: 6, vigor: 6 },
    aptitudes: { Erudição: 6 },
    abilities: ["Prontidão", "Antecipação Tática", "Sorrateiro"],
    weapons: [["Machado de batalha", "luta", 3]],
    bonds: [["Rhiona", 1, "anseio"], ["Rowan", 0, "neutro"], ["Muirenn", 1, "gratidão"], ["Cavan", 1, "anseio"], ["Malik", 0, "neutro"], ["Sorcha", 1, "respeito"], ["Cormac", 1, "empatia"]],
  },
  {
    name: "Sorcha Roth", subtitle: "Guarda a vila com mão firme", profile: "vigilante", occupation: "Talentosa", level: 3, age: "28",
    attributes: { physical: 8, mind: 6, emotion: 8 }, health: 22, determination: 14,
    skills: { atletismo: 8, disciplina: 8, intuicao: 6, luta: 8, medicina: 6, percepcao: 6, vigor: 8 },
    armor: 1,
    abilities: ["Prontidão", "Guardiã", "Instinto de Sobrevivência"],
    weapons: [["Lança", "luta", 2, "Sobe um passo no primeiro ataque contra quem ainda não atacou você."]],
    gear: [
      ["Escudo", "Ao perder uma disputa de ataque em que somou 7 ou mais, reduza o dano pelo seu resultado baixo."],
      ["Elmo aberto", "1 ponto de armadura. Percepção desce um passo, já descontado na ficha."],
    ],
    bonds: [["Rhiona", 2, "respeito"], ["Rowan", 0, "neutro"], ["Muirenn", 2, "admiração"], ["Cavan", 1, "proteção"], ["Malik", 0, "neutro"], ["Sira", 0, "suspeita"], ["Cormac", 1, "suspeita"]],
  },
  {
    name: "Cormac Coluim", subtitle: "Andarilho com modos de nobre", profile: "executor", occupation: "Aristocrata", level: 3, age: "22",
    attributes: { physical: 8, mind: 8, emotion: 6 }, health: 17, determination: 15,
    skills: { atletismo: 6, disciplina: 8, furtividade: 6, pesquisa: 6, luta: 8, percepcao: 6, persuasao: 6, vigor: 8 },
    aptitudes: { Erudição: 6, Guerra: 6, Nobreza: 6 },
    armor: 2,
    abilities: ["Ímpeto", "Herança", "Plano Estratégico"],
    weapons: [["Espada forjada em castelo", "luta", 3, "Dois dados iguais de 5 ou mais já são crítico.", 5]],
    gear: [["Cota de malha", "2 pontos de armadura. Furtividade desce um passo."]],
    bonds: [["Rhiona", 1, "admiração"], ["Rowan", 0, "neutro"], ["Muirenn", 0, "neutro"], ["Cavan", 2, "vínculo"], ["Malik", 1, "afinidade"], ["Sira", 0, "neutro"], ["Sorcha", 1, "confiança"]],
  },
];

const BOND_DICE = ["", "1d6", "1d8", "1d12"];

export function presetOp2(preset: Op2Preset): Op2Data {
  const op2 = emptyOp2();
  for (const [name, die] of Object.entries(preset.skills)) {
    op2.skills[name as Op2SkillName] = { ...op2.skills[name as Op2SkillName], die };
  }
  // "Ímpeto Fervilhante" já começa a cena com um espaço cheio
  if (preset.abilities.includes("Ímpeto Fervilhante")) op2.scene.impulse = 1;

  return {
    ...op2,
    profile: preset.profile,
    occupation: preset.occupation,
    level: preset.level,
    age: preset.age,
    era: "vigilia",
    attributes: preset.attributes,
    aptitudes: OP2_APTITUDES.vigilia.map((name) => ({ name, die: preset.aptitudes?.[name] ?? 4 })),
    armor: preset.armor ?? 0,
    relationships: preset.bonds.map(([name, grade, feeling]) => ({
      id: crypto.randomUUID(),
      name: `${name} (${feeling})`,
      grade,
      bonus: BOND_DICE[grade],
      used: false,
    })),
  };
}

// O que vai para as listas da ficha
export type Op2Kit = { attacks: ChildValues[]; abilities: ChildValues[]; items: ChildValues[] };
export const emptyKit = (): Op2Kit => ({ attacks: [], abilities: [], items: [] });

export function presetKit({ abilities, weapons, gear = [] }: Op2Preset): Op2Kit {
  const item = (name: string, description: string) => ({
    name, description, category: "0", space: 1, quantity: 1, equipped: true,
  });
  return {
    abilities: abilities.map((name) => {
      const entry = OP2_ABILITIES.find(({ values }) => values.name === name);
      return { cost: "", description: "", ...entry?.values, name, category: "outro" };
    }),
    attacks: weapons.map(([name, skill, modifier, notes = "", pair]) => ({
      name, skill, notes, damage: "RA", damage_bonus: modifier, attack_bonus: 0,
      critical: pair ? String(pair) : "", damage_type: "", range: skill === "luta" ? "Corpo a corpo" : "À distância", special: "",
    })),
    items: [
      ...weapons.map(([name, , modifier, notes = ""]) => item(name, `Arma, dano RA +${modifier}. ${notes}`.trim())),
      ...gear.map(([name, description = ""]) => item(name, description)),
    ],
  };
}
