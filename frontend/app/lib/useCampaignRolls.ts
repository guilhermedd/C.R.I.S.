import { useCallback, useEffect, useRef, useState } from "react";
import type { Roll } from "~/lib/dice";
import {
  getCampaignRolls,
  insertCampaignRoll,
  MAX_ROLLS,
  subscribeToCampaign,
  updateCampaignRoll,
} from "~/services/campaigns";
import type { CampaignRoll } from "~/types/campaign";

// Junta os lançamentos novos aos que já estão na tela, do mais recente ao mais antigo
function merge(current: CampaignRoll[], incoming: CampaignRoll[]) {
  const byId = new Map(current.map((row) => [row.id, row]));
  for (const row of incoming) {
    const known = byId.get(row.id);
    // Um aviso atrasado não pode desfazer um dado que já foi rolado de novo
    if (!known || row.roll.rerolls.length >= known.roll.rerolls.length) byId.set(row.id, row);
  }
  return [...byId.values()]
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
    .slice(0, MAX_ROLLS);
}

// Lançamentos da campanha ao vivo. Sem campanha, não faz nada.
export function useCampaignRolls(campaignId: string | null, onPeopleChanged?: () => void) {
  const [rolls, setRolls] = useState<CampaignRoll[]>([]);
  const [live, setLive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const currentId = useRef<string | null>(null); // lançamento que "rolar de novo" altera
  const queue = useRef(Promise.resolve()); // um envio por vez, na ordem em que foram rolados
  const peopleChanged = useRef(onPeopleChanged);

  useEffect(() => {
    peopleChanged.current = onPeopleChanged;
  }, [onPeopleChanged]);

  useEffect(() => {
    if (!campaignId) return;
    let cancelled = false;
    setRolls([]);
    setLive(false);
    setError(null);

    async function load(id: string) {
      try {
        const loaded = await getCampaignRolls(id);
        if (!cancelled) setRolls((current) => merge(current, loaded));
      } catch (err) {
        console.error("Erro ao carregar lançamentos:", err);
        if (!cancelled) setError("Não foi possível carregar os lançamentos.");
      }
    }

    void load(campaignId);
    const unsubscribe = subscribeToCampaign(campaignId, {
      onConnected: () => {
        if (cancelled) return;
        setLive(true);
        void load(campaignId); // o que aconteceu enquanto a conexão não estava pronta
        peopleChanged.current?.();
      },
      onDisconnected: () => !cancelled && setLive(false),
      onRoll: (row) => !cancelled && setRolls((current) => merge(current, [row])),
      onPeopleChanged: () => !cancelled && peopleChanged.current?.(),
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [campaignId]);

  const send = useCallback((save: () => Promise<CampaignRoll>) => {
    queue.current = queue.current.then(async () => {
      try {
        const saved = await save();
        setRolls((current) => merge(current, [saved]));
        setError(null);
      } catch (err) {
        console.error("Erro ao compartilhar lançamento:", err);
        setError("Seu último lançamento não foi enviado para a campanha.");
      }
    });
  }, []);

  const shareRoll = useCallback(
    (roll: Roll) => {
      if (!campaignId) return;
      const id = crypto.randomUUID();
      currentId.current = id;
      send(() => insertCampaignRoll(id, campaignId, roll));
    },
    [campaignId, send],
  );

  const shareReroll = useCallback(
    (roll: Roll) => {
      const id = currentId.current;
      if (campaignId && id) send(() => updateCampaignRoll(id, roll));
    },
    [campaignId, send],
  );

  return { rolls, live, error, shareRoll, shareReroll };
}
