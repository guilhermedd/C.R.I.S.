import type { AttributeKey, SkillName } from "~/types/character";

type SkillRule = {
  attribute: AttributeKey;
  trainedOnly?: boolean; // marcada com * na ficha
  loadPenalty?: boolean; // marcada com + na ficha
};

export const SKILL_RULES: Record<SkillName, SkillRule> = {
  acrobacia: { attribute: "agility", loadPenalty: true },
  adestramento: { attribute: "presence", trainedOnly: true },
  artes: { attribute: "presence", trainedOnly: true },
  atletismo: { attribute: "strength" },
  atualidades: { attribute: "intellect" },
  ciencias: { attribute: "intellect", trainedOnly: true },
  crime: { attribute: "agility", trainedOnly: true, loadPenalty: true },
  diplomacia: { attribute: "presence" },
  enganacao: { attribute: "presence" },
  fortitude: { attribute: "vigor" },
  furtividade: { attribute: "agility", loadPenalty: true },
  iniciativa: { attribute: "agility" },
  intimidacao: { attribute: "presence" },
  intuicao: { attribute: "presence" },
  investigacao: { attribute: "intellect" },
  luta: { attribute: "strength" },
  medicina: { attribute: "intellect" },
  ocultismo: { attribute: "intellect", trainedOnly: true },
  percepcao: { attribute: "presence" },
  pilotagem: { attribute: "agility", trainedOnly: true },
  pontaria: { attribute: "agility" },
  profissao: { attribute: "intellect", trainedOnly: true },
  reflexos: { attribute: "agility" },
  religiao: { attribute: "presence", trainedOnly: true },
  sobrevivencia: { attribute: "intellect" },
  tatica: { attribute: "intellect", trainedOnly: true },
  tecnologia: { attribute: "intellect", trainedOnly: true },
  vontade: { attribute: "presence" },
};
