import { useEffect, useState } from "react";
import { getCampaign } from "~/services/campaigns";
import type { Campaign } from "~/types/campaign";

export function useCampaign(id: string | undefined, userId: string | undefined) {
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id || !userId) return;
    let cancelled = false;

    async function load(campaignId: string) {
      setCampaign(null);
      setError(null);
      try {
        const data = await getCampaign(campaignId);
        if (cancelled) return;
        if (data) setCampaign(data);
        else setError("Campanha não encontrada, ou você não participa dela.");
      } catch (err) {
        console.error("Erro ao carregar campanha:", err);
        if (!cancelled) setError("Não foi possível carregar a campanha.");
      }
    }

    void load(id);
    return () => {
      cancelled = true;
    };
  }, [id, userId]);

  return { campaign, setCampaign, error };
}
