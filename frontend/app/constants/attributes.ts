import type { AttributeKey } from "~/types/character";

// Centro de cada círculo da roda, em % da imagem (720x720)
export const ATTRIBUTE_FIELDS: { key: AttributeKey; label: string; x: number; y: number }[] = [
  { key: "agility", label: "Agilidade", x: 50.4, y: 16 },
  { key: "strength", label: "Força", x: 19.6, y: 37.2 },
  { key: "intellect", label: "Intelecto", x: 81.7, y: 37.2 },
  { key: "presence", label: "Presença", x: 29.4, y: 74.6 },
  { key: "vigor", label: "Vigor", x: 70.6, y: 74.6 },
];

export const ATTRIBUTE_SHORT: Record<AttributeKey, string> = {
  strength: "FOR",
  agility: "AGI",
  intellect: "INT",
  presence: "PRE",
  vigor: "VIG",
};
