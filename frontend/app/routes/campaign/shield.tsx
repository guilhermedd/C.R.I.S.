import { Link, Navigate, useParams } from "react-router";
import DiceRoller from "~/components/campaign/DiceRoller";
import PlayerCard from "~/components/campaign/PlayerCard";
import RollFeed from "~/components/campaign/RollFeed";
import ThreatsInPlay from "~/components/campaign/ThreatsInPlay";
import { RollResult } from "~/components/sheet/Dice";
import { useCampaign } from "~/lib/useCampaign";
import { useCampaignRolls } from "~/lib/useCampaignRolls";
import { useDice } from "~/lib/useDice";
import { usePlayers } from "~/lib/usePlayers";
import { useAuth } from "~/services/auth";

export function meta() {
  return [{ title: "Escudo do mestre · C.R.I.S." }];
}

export default function MasterShield() {
  const { id } = useParams();
  const { user, loading } = useAuth();
  const { campaign, error } = useCampaign(id, user?.id);

  if (!loading && !user) return <Navigate to="/login" replace />;
  if (user && campaign && campaign.master_id !== user.id) {
    return <Navigate to={`/campaigns/${campaign.id}`} replace />;
  }

  return (
    <main className="mx-auto max-w-[100rem] space-y-6 px-6 py-8">
      <Link to={`/campaigns/${id}`} className="text-sm text-purple-500 hover:text-purple-400">
        ← Voltar para a campanha
      </Link>
      {error ? (
        <p role="alert" className="text-red-400">{error}</p>
      ) : !campaign ? (
        <p className="text-zinc-500">Carregando escudo...</p>
      ) : (
        <>
          <header>
            <p className="text-sm text-zinc-400">Escudo do mestre</p>
            <h1 className="break-words text-5xl font-bold leading-none">{campaign.name}</h1>
          </header>
          <Shield key={campaign.id} campaignId={campaign.id} />
        </>
      )}
    </main>
  );
}

function Shield({ campaignId }: { campaignId: string }) {
  const { players, savePlayer, reloadPlayers, error: playersError } = usePlayers(campaignId);
  const { rolls, live, error: rollsError, ...share } = useCampaignRolls(campaignId, reloadPlayers);
  const dice = useDice(share);

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_26rem]">
      <div className="min-w-0 space-y-10">
        <section className="space-y-4">
          <h2 className="border-b border-zinc-800 pb-2 text-lg font-bold">Agentes</h2>
          {playersError && <p role="alert" className="text-red-400">{playersError}</p>}
          {players?.length === 0 && <p className="text-zinc-500">Nenhum jogador entrou ainda.</p>}
          <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
            {players?.map(({ person, character }) =>
              character ? (
                <PlayerCard
                  key={character.id}
                  character={character}
                  username={person.username}
                  onSave={(changes) => savePlayer(character.id, changes)}
                />
              ) : (
                <p key={person.user_id} className="self-start rounded-md border border-dashed border-zinc-700 p-4 text-zinc-400">
                  {person.username} ainda não escolheu um agente.
                </p>
              ),
            )}
          </div>
        </section>

        <ThreatsInPlay campaignId={campaignId} onRoll={dice.handleRoll} />
      </div>

      <section className="min-w-0 space-y-4 xl:sticky xl:top-24 xl:self-start">
        <h2 className="border-b border-zinc-800 pb-2 text-lg font-bold">Lançamentos</h2>
        <p className="text-sm text-zinc-400">Os jogadores não veem os seus.</p>
        <DiceRoller onRoll={dice.handleRoll} />
        <RollFeed rolls={rolls} live={live} error={rollsError} />
      </section>

      <RollResult {...dice.result} />
    </div>
  );
}
