import { isRoll } from "~/lib/dice";
import type { Roll } from "~/lib/dice";
import { supabase } from "~/lib/supabase";
import type { Vitals } from "~/lib/useVitals";
import { removeImage, uploadImage } from "~/services/images";
import type {
  Campaign,
  CampaignInvite,
  CampaignPerson,
  CampaignRoll,
  CampaignValues,
} from "~/types/campaign";
import type { Character, CharacterListItem } from "~/types/character";

// As permissões ficam no banco: veja supabase/campaigns.sql

const BUCKET = "campaign-images";

// ==================== campanhas ====================

// O banco devolve só as campanhas em que o usuário é mestre ou jogador
export async function getCampaigns(): Promise<Campaign[]> {
  const { data, error } = await supabase
    .from("campaigns")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data as Campaign[];
}

export async function getCampaign(id: string): Promise<Campaign | null> {
  const { data, error } = await supabase.from("campaigns").select("*").eq("id", id).maybeSingle();

  if (error) throw error;
  return data as Campaign | null;
}

export async function insertCampaign(userId: string, values: CampaignValues): Promise<Campaign> {
  const image_path = values.image ? await uploadImage(BUCKET, userId, values.image) : null;
  const { data, error } = await supabase
    .from("campaigns")
    .insert({ name: values.name, description: values.description, image_path })
    .select("*")
    .single();

  if (error) {
    await removeImage(BUCKET, image_path);
    throw error;
  }
  return data as Campaign;
}

export async function updateCampaign(
  campaign: Campaign,
  values: CampaignValues,
): Promise<Campaign> {
  const uploaded = values.image ? await uploadImage(BUCKET, campaign.master_id, values.image) : null;
  const { data, error } = await supabase
    .from("campaigns")
    .update({
      name: values.name,
      description: values.description,
      ...(uploaded && { image_path: uploaded }),
    })
    .eq("id", campaign.id)
    .select("*")
    .single();

  if (error) {
    await removeImage(BUCKET, uploaded);
    throw error;
  }
  if (uploaded) await removeImage(BUCKET, campaign.image_path);
  return data as Campaign;
}

export async function deleteCampaign(campaign: Campaign): Promise<void> {
  const { error } = await supabase.from("campaigns").delete().eq("id", campaign.id);
  if (error) throw error;
  await removeImage(BUCKET, campaign.image_path);
}

// ==================== convite e participantes ====================

// Só o mestre recebe o código; para os demais o resultado é null
export async function getInviteCode(campaignId: string): Promise<string | null> {
  const { data, error } = await supabase
    .from("campaign_invites")
    .select("code")
    .eq("campaign_id", campaignId)
    .maybeSingle();

  if (error) throw error;
  return data?.code ?? null;
}

// Cria um código novo e invalida o anterior
export async function createInviteCode(campaignId: string): Promise<string> {
  const { data, error } = await supabase.rpc("create_campaign_invite", { target: campaignId });
  if (error) throw error;
  return data as string;
}

export async function getInvite(code: string): Promise<CampaignInvite | null> {
  const { data, error } = await supabase
    .rpc("get_campaign_invite", { invite_code: code })
    .maybeSingle();

  if (error) throw error;
  return data as CampaignInvite | null;
}

export async function joinCampaign(code: string, characterId: string | null): Promise<string> {
  const { data, error } = await supabase.rpc("join_campaign", {
    invite_code: code,
    chosen_character: characterId,
  });

  if (error) throw error;
  return data as string;
}

export async function getCampaignPeople(campaignId: string): Promise<CampaignPerson[]> {
  const { data, error } = await supabase.rpc("get_campaign_people", { target: campaignId });
  if (error) throw error;
  return data as CampaignPerson[];
}

export async function setCampaignCharacter(
  campaignId: string,
  userId: string,
  characterId: string | null,
): Promise<void> {
  const { error } = await supabase
    .from("campaign_members")
    .update({ character_id: characterId })
    .eq("campaign_id", campaignId)
    .eq("user_id", userId);

  if (error) throw error;
}

// Usado pelo jogador para sair e pelo mestre para remover alguém
export async function removeCampaignMember(campaignId: string, userId: string): Promise<void> {
  const { error } = await supabase
    .from("campaign_members")
    .delete()
    .eq("campaign_id", campaignId)
    .eq("user_id", userId);

  if (error) throw error;
}

// Campanha em que o agente está, se houver
export async function getCharacterCampaign(
  characterId: string,
): Promise<Pick<Campaign, "id" | "name"> | null> {
  const { data, error } = await supabase
    .from("campaign_members")
    .select("campaign:campaigns(id, name)")
    .eq("character_id", characterId)
    .maybeSingle();

  if (error) throw error;
  return (data?.campaign ?? null) as unknown as Pick<Campaign, "id" | "name"> | null;
}

// ==================== lançamentos ====================

export const MAX_ROLLS = 50;

export async function getCampaignRolls(campaignId: string): Promise<CampaignRoll[]> {
  const { data, error } = await supabase
    .from("campaign_rolls")
    .select("*")
    .eq("campaign_id", campaignId)
    .order("created_at", { ascending: false })
    .limit(MAX_ROLLS);

  if (error) throw error;
  return (data as CampaignRoll[]).filter((row) => isRoll(row.roll));
}

export async function insertCampaignRoll(
  id: string,
  campaignId: string,
  roll: Roll,
): Promise<CampaignRoll> {
  const { data, error } = await supabase
    .from("campaign_rolls")
    .insert({ id, campaign_id: campaignId, roll })
    .select("*")
    .single();

  if (error) throw error;
  return data as CampaignRoll;
}

export async function updateCampaignRoll(id: string, roll: Roll): Promise<CampaignRoll> {
  const { data, error } = await supabase
    .from("campaign_rolls")
    .update({ roll })
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw error;
  return data as CampaignRoll;
}

type CampaignEvents = {
  onConnected: () => void;
  onDisconnected: () => void;
  onRoll: (roll: CampaignRoll) => void;
  onPeopleChanged: () => void;
};

// Avisos ao vivo. O banco só entrega a cada pessoa o que ela tem permissão de ver.
export function subscribeToCampaign(campaignId: string, events: CampaignEvents): () => void {
  const filter = `campaign_id=eq.${campaignId}`;

  function handleRoll({ new: row }: { new: Partial<CampaignRoll> }) {
    if (isRoll(row.roll)) events.onRoll(row as CampaignRoll);
  }

  const channel = supabase
    .channel(`campaign-${campaignId}-${crypto.randomUUID()}`)
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "campaign_rolls", filter }, handleRoll)
    .on("postgres_changes", { event: "UPDATE", schema: "public", table: "campaign_rolls", filter }, handleRoll)
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "campaign_members", filter }, events.onPeopleChanged)
    .on("postgres_changes", { event: "UPDATE", schema: "public", table: "campaign_members", filter }, events.onPeopleChanged)
    .subscribe((status) => {
      if (status === "SUBSCRIBED") events.onConnected();
      else if (status !== "CLOSED") events.onDisconnected();
    });

  return () => void supabase.removeChannel(channel);
}

// ==================== fichas no escudo do mestre ====================

export async function getCharactersById(ids: string[]): Promise<CharacterListItem[]> {
  if (ids.length === 0) return [];
  const { data, error } = await supabase
    .from("characters")
    .select("*, class:classes(name), path:class_paths(name)")
    .in("id", ids);

  if (error) throw error;
  return data as CharacterListItem[];
}

// Única coisa que o mestre pode mudar na ficha de um jogador
export async function setCharacterVitals(
  characterId: string,
  { health = null, determination = null }: { [K in keyof Vitals]?: number | null },
): Promise<void> {
  const { error } = await supabase.rpc("set_character_vitals", {
    target: characterId,
    new_health: health,
    new_determination: determination,
  });

  if (error) throw error;
}

// Avisa quando uma destas fichas é salva, por quem quer que seja
export function subscribeToCharacters(
  ids: string[],
  events: { onConnected: () => void; onChange: (row: Partial<Character>) => void },
): () => void {
  const channel = supabase
    .channel(`characters-${crypto.randomUUID()}`)
    .on(
      "postgres_changes",
      { event: "UPDATE", schema: "public", table: "characters", filter: `id=in.(${ids.join(",")})` },
      ({ new: row }: { new: Partial<Character> }) => events.onChange(row),
    )
    .subscribe((status) => {
      if (status === "SUBSCRIBED") events.onConnected();
    });

  return () => void supabase.removeChannel(channel);
}

// ==================== erros ====================

export function campaignError(err: unknown, fallback: string): string {
  const { code, message } = (err ?? {}) as { code?: string; message?: string };
  if (code === "P0001" && message) return message; // mensagens escritas em campaigns.sql
  if (code === "23505") return "Este agente já está em outra campanha.";
  if (code === "42501") return "Você não tem permissão para fazer isso.";
  return fallback;
}
