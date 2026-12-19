import { supabase } from "~/lib/supabase";
import { removeImage, uploadImage } from "~/services/images";
import type { CampaignThreat, Threat, ThreatValues } from "~/types/threat";

// As permissões ficam no banco: veja supabase/threats.sql

const BUCKET = "threat-images";

// ==================== catálogo (escrita só para administradores) ====================

export async function getThreats(): Promise<Threat[]> {
  const { data, error } = await supabase.from("threats").select("*").order("name");

  if (error) throw error;
  return data as Threat[];
}

export async function getThreat(id: string): Promise<Threat | null> {
  const { data, error } = await supabase.from("threats").select("*").eq("id", id).maybeSingle();

  if (error) throw error;
  return data as Threat | null;
}

// Sem "current", cadastra uma ameaça nova. Sem imagem, mantém a que já existe.
export async function saveThreat(
  values: ThreatValues,
  image: File | null,
  current?: Threat,
): Promise<Threat> {
  const uploaded = image ? await uploadImage(BUCKET, "threats", image) : null;
  const row = { ...values, ...(uploaded && { image_path: uploaded }) };
  const table = supabase.from("threats");
  const { data, error } = await (current ? table.update(row).eq("id", current.id) : table.insert(row))
    .select("*")
    .single();

  if (error) {
    await removeImage(BUCKET, uploaded);
    throw error;
  }
  if (uploaded && current) await removeImage(BUCKET, current.image_path);
  return data as Threat;
}

export async function deleteThreat(threat: Threat): Promise<void> {
  const { error } = await supabase.from("threats").delete().eq("id", threat.id);
  if (error) throw error;
  await removeImage(BUCKET, threat.image_path);
}

// ==================== ameaças em jogo (só o mestre) ====================

const WITH_THREAT = "*, threat:threats(*)";

export async function getCampaignThreats(campaignId: string): Promise<CampaignThreat[]> {
  const { data, error } = await supabase
    .from("campaign_threats")
    .select(WITH_THREAT)
    .eq("campaign_id", campaignId)
    .order("created_at");

  if (error) throw error;
  return data as unknown as CampaignThreat[];
}

export async function addCampaignThreat(
  campaignId: string,
  threat: Threat,
  name: string,
): Promise<CampaignThreat> {
  const { data, error } = await supabase
    .from("campaign_threats")
    .insert({
      campaign_id: campaignId,
      threat_id: threat.id,
      name,
      health_current: threat.health_max,
      determination_current: threat.determination_max,
    })
    .select(WITH_THREAT)
    .single();

  if (error) throw error;
  return data as unknown as CampaignThreat;
}

export async function updateCampaignThreat(
  id: string,
  changes: Partial<Pick<CampaignThreat, "health_current" | "determination_current">>,
): Promise<void> {
  const { error } = await supabase
    .from("campaign_threats")
    .update(changes)
    .eq("id", id)
    .select("id")
    .single();

  if (error) throw error;
}

export async function removeCampaignThreat(id: string): Promise<void> {
  const { error } = await supabase.from("campaign_threats").delete().eq("id", id);
  if (error) throw error;
}
