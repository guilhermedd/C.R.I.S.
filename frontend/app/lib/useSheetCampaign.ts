import { useEffect, useState } from "react";
import { getCharacterCampaign, subscribeToCharacters } from "~/services/campaigns";
import { getCharacter } from "~/services/resources";
import type { Campaign } from "~/types/campaign";
import type { CharacterWithRelations } from "~/types/character";

// Campanha que recebe os lançamentos desta ficha
export function useCharacterCampaign(characterId: string) {
  const [campaign, setCampaign] = useState<Pick<Campaign, "id" | "name"> | null>(null);

  useEffect(() => {
    let cancelled = false;
    getCharacterCampaign(characterId)
      .then((found) => !cancelled && setCampaign(found))
      .catch((err) => console.error("Erro ao buscar a campanha do agente:", err)); // a ficha funciona sem ela
    return () => {
      cancelled = true;
    };
  }, [characterId]);

  return campaign;
}

// Em campanha, o mestre pode mudar vida e determinação com a ficha aberta
export function useLiveVitals(
  characterId: string,
  inCampaign: boolean,
  receive: (row: Partial<CharacterWithRelations>) => void,
) {
  useEffect(() => {
    if (!inCampaign) return;

    async function catchUp() {
      try {
        const current = await getCharacter(characterId);
        if (current) receive(current);
      } catch (err) {
        console.error("Erro ao atualizar vida e determinação:", err);
      }
    }

    return subscribeToCharacters([characterId], {
      onConnected: () => void catchUp(),
      onChange: receive,
    });
  }, [characterId, inCampaign, receive]);
}
