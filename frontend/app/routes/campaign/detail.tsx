import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router";
import { X } from "lucide-react";
import CampaignForm from "~/components/campaign/CampaignForm";
import CampaignImage from "~/components/campaign/CampaignImage";
import CharacterSelect from "~/components/campaign/CharacterSelect";
import DiceRoller from "~/components/campaign/DiceRoller";
import InviteLink from "~/components/campaign/InviteLink";
import RollFeed from "~/components/campaign/RollFeed";
import CharacterAvatar from "~/components/CharacterAvatar";
import { RollResult } from "~/components/sheet/Dice";
import { useCampaign } from "~/lib/useCampaign";
import { useCampaignRolls } from "~/lib/useCampaignRolls";
import { useDice } from "~/lib/useDice";
import { useAuth } from "~/services/auth";
import {
  campaignError,
  deleteCampaign,
  getCampaignPeople,
  removeCampaignMember,
  setCampaignCharacter,
  updateCampaign,
} from "~/services/campaigns";
import { getCharacters } from "~/services/resources";
import type { Campaign, CampaignPerson } from "~/types/campaign";
import type { CharacterListItem } from "~/types/character";

export function meta() {
  return [{ title: "Campanha · C.R.I.S." }];
}

export default function CampaignDetail() {
  const { id } = useParams();
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id;
  const { campaign, setCampaign, error } = useCampaign(id, userId);

  if (!authLoading && !user) return <Navigate to="/login" replace />;

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-6 py-8">
      <Link to="/campaigns" className="text-sm text-purple-500 hover:text-purple-400">
        ← Campanhas
      </Link>
      {error ? (
        <p role="alert" className="text-red-400">{error}</p>
      ) : !campaign || !userId ? (
        <p className="text-zinc-500">Carregando campanha...</p>
      ) : (
        <CampaignTable key={campaign.id} campaign={campaign} userId={userId} onChange={setCampaign} />
      )}
    </main>
  );
}

function CampaignTable({
  campaign,
  userId,
  onChange,
}: {
  campaign: Campaign;
  userId: string;
  onChange: (campaign: Campaign) => void;
}) {
  const navigate = useNavigate();
  const isMaster = campaign.master_id === userId;

  const [people, setPeople] = useState<CampaignPerson[]>([]);
  const [characters, setCharacters] = useState<CharacterListItem[]>([]);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPeople = useCallback(async () => {
    try {
      setPeople(await getCampaignPeople(campaign.id));
    } catch (err) {
      console.error("Erro ao carregar participantes:", err);
      setError("Não foi possível carregar os participantes.");
    }
  }, [campaign.id]);

  useEffect(() => {
    void loadPeople();
  }, [loadPeople]);

  useEffect(() => {
    if (isMaster) return;
    let cancelled = false;
    getCharacters(userId)
      .then((data) => !cancelled && setCharacters(data))
      .catch((err) => {
        console.error("Erro ao carregar agentes:", err);
        if (!cancelled) setError("Não foi possível carregar seus agentes.");
      });
    return () => {
      cancelled = true;
    };
  }, [isMaster, userId]);

  const { rolls, live, error: rollsError, ...share } = useCampaignRolls(campaign.id, loadPeople);
  const dice = useDice(share);

  const myCharacterId = people.find((person) => person.user_id === userId)?.character_id ?? null;

  async function run(action: () => Promise<void>, fallback: string) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (err) {
      console.error(fallback, err);
      setError(campaignError(err, fallback));
    } finally {
      setBusy(false);
    }
  }

  const handleCharacter = (characterId: string | null) =>
    run(async () => {
      await setCampaignCharacter(campaign.id, userId, characterId);
      await loadPeople();
    }, "Não foi possível trocar o agente.");

  function handleRemove(person: CampaignPerson) {
    if (!window.confirm(`Remover ${person.username} da campanha?`)) return;
    void run(async () => {
      await removeCampaignMember(campaign.id, person.user_id);
      await loadPeople();
    }, "Não foi possível remover o jogador.");
  }

  function handleLeave() {
    if (!window.confirm("Sair desta campanha?")) return;
    void run(async () => {
      await removeCampaignMember(campaign.id, userId);
      navigate("/campaigns");
    }, "Não foi possível sair da campanha.");
  }

  function handleDelete() {
    if (!window.confirm(`Excluir "${campaign.name}" e todos os lançamentos? Não dá para desfazer.`)) return;
    void run(async () => {
      await deleteCampaign(campaign);
      navigate("/campaigns");
    }, "Não foi possível excluir a campanha.");
  }

  if (editing) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="text-5xl font-bold leading-none">Editar campanha</h1>
        <CampaignForm
          campaign={campaign}
          submitLabel="Salvar"
          onSave={async (values) => {
            onChange(await updateCampaign(campaign, values));
            setEditing(false);
          }}
          onCancel={() => setEditing(false)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header className="overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900">
        <CampaignImage path={campaign.image_path} className="h-56 w-full" />
        <div className="space-y-3 p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <h1 className="min-w-0 break-words text-5xl font-bold leading-none">{campaign.name}</h1>
            <div className="flex gap-4 text-sm">
              {isMaster ? (
                <>
                  <Link to={`/campaigns/${campaign.id}/shield`} className="font-bold text-purple-400 hover:text-purple-300">
                    Abrir escudo do mestre
                  </Link>
                  <button type="button" onClick={() => setEditing(true)} className="cursor-pointer text-purple-400 hover:text-purple-300">
                    Editar
                  </button>
                  <button type="button" disabled={busy} onClick={handleDelete} className="cursor-pointer text-red-400 hover:text-red-300">
                    Excluir
                  </button>
                </>
              ) : (
                <button type="button" disabled={busy} onClick={handleLeave} className="cursor-pointer text-red-400 hover:text-red-300">
                  Sair da campanha
                </button>
              )}
            </div>
          </div>
          {campaign.description && (
            <p className="whitespace-pre-line break-words text-zinc-300">{campaign.description}</p>
          )}
        </div>
      </header>

      {error && <p role="alert" className="text-red-400">{error}</p>}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
        <div className="min-w-0 space-y-8">
          {isMaster ? (
            <Section title="Convidar jogadores">
              <InviteLink campaignId={campaign.id} />
            </Section>
          ) : (
            <Section title="Seu personagem">
              <CharacterSelect characters={characters} value={myCharacterId} disabled={busy} onChange={(characterId) => void handleCharacter(characterId)} />
              {myCharacterId ? (
                <Link to={`/characters/${myCharacterId}`} className="text-sm text-purple-400 hover:text-purple-300">
                  Abrir a ficha e rolar por ela
                </Link>
              ) : (
                <p className="text-sm text-zinc-500">
                  Escolha um agente para que as rolagens da ficha apareçam aqui.
                </p>
              )}
            </Section>
          )}

          <Section title="Participantes">
            <ul className="space-y-3">
              {people.map((person) => (
                <li key={person.user_id} className="flex items-center gap-4">
                  <CharacterAvatar name={person.character_name ?? person.username} url={person.avatar_url} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">{person.character_name ?? person.username}</p>
                    <p className="truncate text-sm text-zinc-400">
                      {person.is_master
                        ? "Mestre"
                        : person.character_id
                          ? `${person.username} · ${person.class_name ?? "Mundano"} · NEX ${person.nex}%`
                          : "Ainda sem agente"}
                    </p>
                  </div>
                  {isMaster && !person.is_master && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleRemove(person)}
                      aria-label={`Remover ${person.username}`}
                      title="Remover da campanha"
                      className="cursor-pointer text-zinc-500 hover:text-red-500"
                    >
                      <X size={18} />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </Section>
        </div>

        <Section title="Lançamentos">
          {isMaster && (
            <p className="text-sm text-zinc-400">
              Você vê os lançamentos de todos. Os jogadores não veem os seus.
            </p>
          )}
          <DiceRoller onRoll={dice.handleRoll} />
          <RollFeed rolls={rolls} live={live} error={rollsError} />
        </Section>
      </div>

      <RollResult {...dice.result} />
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="min-w-0 space-y-4">
      <h2 className="border-b border-zinc-800 pb-2 text-lg font-bold">{title}</h2>
      {children}
    </section>
  );
}
