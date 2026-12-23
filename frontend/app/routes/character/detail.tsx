import { useEffect, useState } from "react";
import { Navigate, NavLink, useParams } from "react-router";
import Op2Sheet from "~/components/op2/Op2Sheet";
import CharacterSheet from "~/components/sheet/CharacterSheet";
import { useAuth } from "~/services/auth";
import { getCharacterWithRelations } from "~/services/resources";
import type { CharacterWithRelations } from "~/types/character";

export function meta() {
  return [{ title: "Ficha · C.R.I.S." }];
}

export default function CharacterDetail() {
  const { id } = useParams();
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id;

  const [character, setCharacter] = useState<CharacterWithRelations | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id || !userId) return;
    let cancelled = false;

    async function fetchCharacter(characterId: string) {
      setLoading(true);
      setError(null);
      setCharacter(null);

      try {
        const data = await getCharacterWithRelations(characterId);
        if (cancelled) return;
        if (data) setCharacter(data);
        else setError("Agente não encontrado.");
      } catch (err) {
        console.error("Erro ao carregar personagem:", err);
        if (!cancelled) setError("Não foi possível carregar o agente.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void fetchCharacter(id);
    return () => {
      cancelled = true;
    };
  }, [id, userId]);

  if (!authLoading && !user) return <Navigate to="/login" replace />;

  return (
    <main className="mx-auto max-w-[90rem] space-y-6 px-6 py-8">
      <div className="flex justify-between gap-4 text-sm text-purple-500">
        <NavLink to="/characters" className="hover:text-purple-400">
          ← Meus agentes
        </NavLink>
        {character && (
          <NavLink to={`/characters/${character.id}/print`} target="_blank" className="hover:text-purple-400">
            Salvar PDF
          </NavLink>
        )}
      </div>

      {error ? (
        <p role="alert" className="text-red-500">{error}</p>
      ) : loading || !character ? (
        <p className="text-zinc-500">Carregando agente...</p>
      ) : character.op2 ? (
        <Op2Sheet key={character.id} initial={character} op2={character.op2} readOnly={character.user_id !== userId} />
      ) : (
        <CharacterSheet key={character.id} initial={character} readOnly={character.user_id !== userId} />
      )}
    </main>
  );
}
