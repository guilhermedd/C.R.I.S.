import type { Attribute } from "~/types/character";

export const ACTION_TYPES = ["Padrão", "Movimento", "Completa", "Livre", "Reação"] as const;

// "test" é um teste como "6d20+25" (vale o maior dado); "damage", uma soma como "4d8+10"
export type ThreatSkill = { name: string; test: string };
export type ThreatPower = { name: string; description: string };
export type ThreatAction = ThreatPower & { type: string; test: string; damage: string };

export type Threat = Attribute & {
  id: string;
  name: string;
  vd: number;
  kind: string;
  size: string;
  health_max: number;
  determination_max: number; // 0 = não usa
  defense: number;
  movement_meters: number;
  senses: string;
  secondary_elements: string;
  resistances: string;
  vulnerabilities: string;
  immunities: string;
  disturbing_presence: string;
  skills: ThreatSkill[];
  actions: ThreatAction[];
  powers: ThreatPower[];
  description: string;
  image_path: string | null;
  created_at: string;
};

export type ThreatValues = Omit<Threat, "id" | "image_path" | "created_at">;

// Uma criatura em jogo, com a própria vida
export type CampaignThreat = {
  id: string;
  campaign_id: string;
  threat_id: string;
  name: string;
  health_current: number;
  determination_current: number;
  created_at: string;
  threat: Threat;
};
