import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router";
import { Plus } from "lucide-react";
import CampaignImage from "~/components/campaign/CampaignImage";
import { useAuth } from "~/services/auth";
import { getCampaigns } from "~/services/campaigns";
import type { Campaign } from "~/types/campaign";

export function meta() {
  return [{ title: "Campanhas · C.R.I.S." }];
}

export default function Campaigns() {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id;

  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await getCampaigns();
        if (!cancelled) setCampaigns(data);
      } catch (err) {
        console.error("Erro ao carregar campanhas:", err);
        if (!cancelled) setError("Não foi possível carregar as campanhas.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  if (!authLoading && !user) return <Navigate to="/login" replace />;

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-8">
        <div>
          <h1 className="text-5xl font-bold leading-none">Campanhas</h1>
          <p className="mt-1 text-sm text-zinc-400">
            As que você mestra e as que você joga. Para entrar em uma, abra o link do mestre.
          </p>
        </div>
        <Link
          to="/campaigns/new"
          className="flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-3 text-sm font-medium hover:bg-purple-700"
        >
          <Plus size={18} />
          Criar campanha
        </Link>
      </header>

      {error ? (
        <p role="alert" className="text-red-400">{error}</p>
      ) : authLoading || loading ? (
        <p className="text-zinc-500">Carregando campanhas...</p>
      ) : campaigns.length === 0 ? (
        <p className="text-zinc-500">Você ainda não participa de nenhuma campanha.</p>
      ) : (
        <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {campaigns.map((campaign) => (
            <li key={campaign.id}>
              <Link
                to={`/campaigns/${campaign.id}`}
                className="block h-full overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900 transition-colors hover:border-zinc-600"
              >
                <CampaignImage path={campaign.image_path} className="h-40 w-full" />
                <div className="space-y-2 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="truncate text-xl font-semibold">{campaign.name}</h2>
                    <span className="shrink-0 rounded-sm bg-purple-500/20 px-2 py-0.5 text-xs text-purple-300">
                      {campaign.master_id === userId ? "Mestre" : "Jogador"}
                    </span>
                  </div>
                  <p className="line-clamp-3 text-sm text-zinc-400">{campaign.description}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
