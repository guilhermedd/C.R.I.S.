import type { Roll } from "~/lib/dice";

export type Campaign = {
  id: string;
  master_id: string;
  name: string;
  description: string;
  image_path: string | null;
  created_at: string;
};

export type CampaignInvite = Pick<Campaign, "name" | "description" | "image_path"> & {
  campaign_id: string;
  master_name: string;
  already_in: boolean;
};

export type CampaignPerson = {
  user_id: string;
  username: string;
  is_master: boolean;
  character_id: string | null;
  character_name: string | null;
  avatar_url: string | null;
  class_name: string | null;
  nex: number | null;
};

export type CampaignRoll = {
  id: string;
  campaign_id: string;
  user_id: string;
  is_master: boolean;
  author_name: string;
  roll: Roll;
  created_at: string;
};

export type CampaignValues = {
  name: string;
  description: string;
  image: File | null; // null mantém a imagem atual
};
