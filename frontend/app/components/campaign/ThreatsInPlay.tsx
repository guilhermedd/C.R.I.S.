import { useEffect, useState } from "react";
import type { Roll } from "~/lib/dice";
import type { Vitals } from "~/lib/useVitals";
import {
  addCampaignThreat,
  getCampaignThreats,
  getThreats,
  removeCampaignThreat,
  updateCampaignThreat,
} from "~/services/threats";
import type { CampaignThreat, Threat } from "~/types/threat";
import CampaignThreatCard from "./CampaignThreatCard";

// Ameaças que o mestre colocou em jogo
export default function ThreatsInPlay({
  campaignId,
  onRoll,
}: {
  campaignId: string;
  onRoll: (roll: Roll) => void;
}) {
  const [entries, setEntries] = useState<CampaignThreat[]>([]);
  const [catalog, setCatalog] = useState<Threat[]>([]);
  const [loading, setLoading] = useState(true);
  const [chosen, setChosen] = useState("");
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [inPlay, all] = await Promise.all([getCampaignThreats(campaignId), getThreats()]);
        if (cancelled) return;
        setEntries(inPlay);
        setCatalog(all);
      } catch (err) {
        console.error("Erro ao carregar ameaças:", err);
        if (!cancelled) setError("Não foi possível carregar as ameaças.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [campaignId]);

  async function handleAdd() {
    const threat = catalog.find((t) => t.id === chosen);
    if (!threat) return;

    // Repetidas viram "Zumbi 2", "Zumbi 3"...
    const names = new Set(entries.map((entry) => entry.name));
    let name = threat.name;
    for (let n = 2; names.has(name); n++) name = `${threat.name} ${n}`;

    setAdding(true);
    setError(null);
    try {
      const added = await addCampaignThreat(campaignId, threat, name);
      setEntries((current) => [...current, added]);
    } catch (err) {
      console.error("Erro ao adicionar ameaça:", err);
      setError("Não foi possível adicionar a ameaça.");
    } finally {
      setAdding(false);
    }
  }

  async function handleRemove(entry: CampaignThreat) {
    if (!window.confirm(`Remover "${entry.name}" do escudo?`)) return;
    setError(null);
    try {
      await removeCampaignThreat(entry.id);
      setEntries((current) => current.filter((e) => e.id !== entry.id));
    } catch (err) {
      console.error("Erro ao remover ameaça:", err);
      setError("Não foi possível remover a ameaça.");
    }
  }

  async function handleSave(id: string, { health, determination }: Partial<Vitals>) {
    const changes = {
      ...(health !== undefined && { health_current: health }),
      ...(determination !== undefined && { determination_current: determination }),
    };
    await updateCampaignThreat(id, changes);
    setEntries((current) => current.map((e) => (e.id === id ? { ...e, ...changes } : e)));
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-zinc-800 pb-2">
        <h2 className="text-lg font-bold">Ameaças</h2>
        <div className="flex min-w-0 gap-2">
          <select
            value={chosen}
            onChange={(e) => setChosen(e.target.value)}
            aria-label="Ameaça para adicionar"
            className="min-w-0 rounded-md border border-white/20 bg-zinc-950 px-3 py-2 text-sm"
          >
            <option value="">
              {loading || catalog.length > 0 ? "Escolha uma ameaça" : "Nenhuma cadastrada"}
            </option>
            {catalog.map((threat) => (
              <option key={threat.id} value={threat.id}>
                {threat.name} (VD {threat.vd})
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={!chosen || adding}
            onClick={() => void handleAdd()}
            className="shrink-0 cursor-pointer rounded-md bg-purple-600 px-4 text-sm font-medium hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Adicionar
          </button>
        </div>
      </div>
      {error && <p role="alert" className="text-red-400">{error}</p>}
      {!loading && entries.length === 0 && !error && (
        <p className="text-zinc-500">Nenhuma ameaça em jogo. Só você vê esta lista.</p>
      )}
      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {entries.map((entry) => (
          <CampaignThreatCard
            key={entry.id}
            entry={entry}
            onSave={(changes) => handleSave(entry.id, changes)}
            onRemove={() => void handleRemove(entry)}
            onRoll={onRoll}
          />
        ))}
      </div>
    </section>
  );
}
