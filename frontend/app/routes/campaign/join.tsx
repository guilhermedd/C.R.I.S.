import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router";
import CampaignImage from "~/components/campaign/CampaignImage";
import CharacterSelect from "~/components/campaign/CharacterSelect";
import { useAuth } from "~/services/auth";
import { campaignError, getInvite, joinCampaign } from "~/services/campaigns";
import { getCharacters } from "~/services/resources";
import type { CampaignInvite } from "~/types/campaign";
import type { CharacterListItem } from "~/types/character";

export function meta() {
  return [{ title: "Convite · C.R.I.S." }];
}

export default function JoinCampaign() {
  const { code = "" } = useParams();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const userId = user?.id;

  const [invite, setInvite] = useState<CampaignInvite | null>(null);
  const [characters, setCharacters] = useState<CharacterListItem[]>([]);
  const [characterId, setCharacterId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    async function load(id: string) {
      setLoading(true);
      setError(null);
      try {
        const [loadedInvite, loadedCharacters] = await Promise.all([
          getInvite(code),
          getCharacters(id),
        ]);
        if (cancelled) return;
        setInvite(loadedInvite);
        setCharacters(loadedCharacters);
      } catch (err) {
        console.error("Erro ao carregar convite:", err);
        if (!cancelled) setError("Não foi possível carregar o convite.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load(userId);
    return () => {
      cancelled = true;
    };
  }, [code, userId]);

  async function handleJoin() {
    setJoining(true);
    setError(null);
    try {
      const campaignId = await joinCampaign(code, characterId);
      navigate(`/campaigns/${campaignId}`, { replace: true });
    } catch (err) {
      console.error("Erro ao entrar na campanha:", err);
      setError(campaignError(err, "Não foi possível entrar na campanha."));
      setJoining(false);
    }
  }

  if (!authLoading && !user) {
    return <Navigate to={`/login?next=${encodeURIComponent(`/campaigns/join/${code}`)}`} replace />;
  }
  if (invite?.already_in) return <Navigate to={`/campaigns/${invite.campaign_id}`} replace />;

  return (
    <main className="mx-auto max-w-xl space-y-6 px-6 py-10">
      {authLoading || loading ? (
        <p className="text-zinc-500">Carregando convite...</p>
      ) : !invite ? (
        <p role="alert" className="text-red-400">
          {error ?? "Este convite não é mais válido. Peça um novo link ao mestre."}
        </p>
      ) : (
        <>
          <CampaignImage path={invite.image_path} className="h-52 w-full rounded-lg" />
          <header>
            <p className="text-sm text-zinc-400">{invite.master_name} convidou você para</p>
            <h1 className="break-words text-5xl font-bold leading-none">{invite.name}</h1>
          </header>
          {invite.description && (
            <p className="whitespace-pre-line break-words text-zinc-300">{invite.description}</p>
          )}
          <CharacterSelect
            characters={characters}
            value={characterId}
            disabled={joining}
            onChange={setCharacterId}
          />
          <p className="text-sm text-zinc-500">
            O mestre poderá ver a ficha completa do agente, incluindo as anotações, e mudar a vida e a
            determinação dele. Você pode escolher ou trocar o agente depois.{" "}
            {characters.length === 0 && (
              <Link to="/characters/new" className="text-purple-400 hover:text-purple-300">
                Criar agente
              </Link>
            )}
          </p>
          {error && <p role="alert" className="text-red-400">{error}</p>}
          <button
            type="button"
            disabled={joining}
            onClick={() => void handleJoin()}
            className="w-full cursor-pointer rounded-lg bg-purple-600 px-5 py-3 font-medium hover:bg-purple-700 disabled:opacity-50"
          >
            {joining ? "Entrando..." : "Entrar na campanha"}
          </button>
        </>
      )}
    </main>
  );
}
