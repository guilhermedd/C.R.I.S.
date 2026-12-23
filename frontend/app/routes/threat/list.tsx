import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router";
import { Plus } from "lucide-react";
import { RollResult } from "~/components/sheet/Dice";
import ThreatCard from "~/components/threat/ThreatCard";
import { useDice } from "~/lib/useDice";
import { useAuth, useIsAdmin } from "~/services/auth";
import { deleteThreat, getThreats } from "~/services/threats";
import type { Threat } from "~/types/threat";

const notShared = () => {}; // fora de uma campanha, ninguém mais vê a rolagem
const LOCAL = { shareRoll: notShared, shareReroll: notShared };

export function meta() {
  return [{ title: "Ameaças · C.R.I.S." }];
}

export default function Threats() {
  const { user, loading: authLoading } = useAuth();
  const { isAdmin } = useIsAdmin();
  const userId = user?.id;
  const dice = useDice(LOCAL);

  const [threats, setThreats] = useState<Threat[]>([]);
  const [search, setSearch] = useState("");
  const [kind, setKind] = useState(""); // vazio = todas
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    async function load() {
      try {
        const data = await getThreats();
        if (!cancelled) setThreats(data);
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
  }, [userId]);

  async function handleDelete(threat: Threat) {
    if (!window.confirm(`Excluir "${threat.name}"? Não dá para desfazer.`)) return;
    setError(null);
    try {
      await deleteThreat(threat);
      setThreats((current) => current.filter((t) => t.id !== threat.id));
    } catch (err) {
      console.error("Erro ao excluir ameaça:", err);
      const code = (err as { code?: string }).code ?? "";
      setError(
        ["23503", "23001"].includes(code)
          ? `"${threat.name}" está em uso em uma campanha. O mestre precisa removê-la do escudo antes.`
          : "Não foi possível excluir a ameaça.",
      );
    }
  }

  if (!authLoading && !user) return <Navigate to="/login" replace />;

  const term = search.trim().toLowerCase();
  const kinds = [...new Set(threats.map((threat) => threat.kind).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const shown = threats
    .filter((threat) => threat.name.toLowerCase().includes(term) && (!kind || threat.kind === kind))
    .sort((a, b) => a.vd - b.vd || a.name.localeCompare(b.name));

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-6 py-10">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-8">
        <h1 className="text-5xl font-bold leading-none">Ameaças</h1>
        <div className="flex flex-wrap gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome"
            aria-label="Buscar ameaça"
            className="rounded-md border border-white/20 bg-zinc-950 px-3 py-2"
          />
          {isAdmin && (
            <Link
              to="/admin?tab=threat"
              className="flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium hover:bg-purple-700"
            >
              <Plus size={18} />
              Adicionar ameaça
            </Link>
          )}
        </div>
      </header>

      {kinds.length > 1 && (
        <div role="group" aria-label="Filtrar por tipo" className="flex flex-wrap gap-2">
          {["", ...kinds].map((option) => (
            <button key={option} type="button" aria-pressed={kind === option} onClick={() => setKind(option)} className="chip">
              {option || "Todas"}
            </button>
          ))}
        </div>
      )}

      {error && <p role="alert" className="text-red-400">{error}</p>}
      {authLoading || loading ? (
        <p className="text-zinc-500">Carregando ameaças...</p>
      ) : shown.length === 0 ? (
        !error && <p className="text-zinc-500">{term || kind ? "Nenhuma ameaça encontrada." : "Nenhuma ameaça cadastrada."}</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {shown.map((threat) => (
            <ThreatCard
              key={threat.id}
              threat={threat}
              onRoll={dice.handleRoll}
              vitals={
                <>
                  <p className="bg-red-700 py-2 text-center">Vida: {threat.health_max}</p>
                  {threat.determination_max > 0 && (
                    <p className="bg-cyan-800 py-2 text-center">Determinação: {threat.determination_max}</p>
                  )}
                </>
              }
              actions={
                isAdmin && (
                  <>
                    <Link to={`/threats/${threat.id}/edit`} className="text-purple-400 hover:text-purple-300">
                      Editar
                    </Link>
                    <button type="button" onClick={() => void handleDelete(threat)} className="cursor-pointer text-red-400 hover:text-red-300">
                      Excluir
                    </button>
                  </>
                )
              }
            />
          ))}
        </div>
      )}

      <RollResult {...dice.result} />
    </main>
  );
}
