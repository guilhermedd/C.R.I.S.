import { useCallback, useEffect, useState } from "react";
import type { Vitals } from "~/lib/useVitals";
import {
  getCampaignPeople,
  getCharactersById,
  setCharacterVitals,
  subscribeToCharacters,
} from "~/services/campaigns";
import type { CampaignPerson } from "~/types/campaign";
import type { CharacterListItem } from "~/types/character";

type Player = { person: CampaignPerson; character: CharacterListItem | null };

// Jogadores e suas fichas, atualizados quando alguém mexe na própria ficha
export function usePlayers(campaignId: string) {
  const [players, setPlayers] = useState<Player[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reloadPlayers = useCallback(async () => {
    try {
      const people = (await getCampaignPeople(campaignId)).filter((person) => !person.is_master);
      const characters = await getCharactersById(people.flatMap((person) => person.character_id ?? []));
      setPlayers(
        people.map((person) => ({
          person,
          character: characters.find((character) => character.id === person.character_id) ?? null,
        })),
      );
      setError(null);
    } catch (err) {
      console.error("Erro ao carregar jogadores:", err);
      setError("Não foi possível carregar os jogadores.");
    }
  }, [campaignId]);

  useEffect(() => {
    void reloadPlayers();
  }, [reloadPlayers]);

  const ids = (players ?? []).flatMap(({ character }) => character?.id ?? []).sort().join(",");

  useEffect(() => {
    if (!ids) return;
    const reload = () => void reloadPlayers();
    return subscribeToCharacters(ids.split(","), { onConnected: reload, onChange: reload });
  }, [ids, reloadPlayers]);

  const savePlayer = useCallback(async (characterId: string, changes: Partial<Vitals>) => {
    await setCharacterVitals(characterId, changes);
    setPlayers(
      (current) =>
        current?.map(({ person, character }) => ({
          person,
          character:
            character?.id === characterId
              ? {
                  ...character,
                  health_current: changes.health ?? character.health_current,
                  determination_current: changes.determination ?? character.determination_current,
                }
              : character,
        })) ?? null,
    );
  }, []);

  return { players, savePlayer, reloadPlayers, error };
}
