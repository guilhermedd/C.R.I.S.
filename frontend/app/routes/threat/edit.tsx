import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router";
import ThreatForm from "~/components/admin/ThreatForm";
import { useIsAdmin } from "~/services/auth";
import { getThreat } from "~/services/threats";
import type { Threat } from "~/types/threat";

export function meta() {
  return [{ title: "Editar ameaça · C.R.I.S." }];
}

export default function EditThreat() {
  const { id = "" } = useParams();
  const { isAdmin, loading } = useIsAdmin();
  const navigate = useNavigate();
  const [threat, setThreat] = useState<Threat | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;

    async function load() {
      try {
        const data = await getThreat(id);
        if (cancelled) return;
        if (data) setThreat(data);
        else setError("Ameaça não encontrada.");
      } catch (err) {
        console.error("Erro ao carregar ameaça:", err);
        if (!cancelled) setError("Não foi possível carregar a ameaça.");
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [id, isAdmin]);

  if (loading) return <p className="p-8 text-center text-zinc-500">Carregando...</p>;
  if (!isAdmin) return <Navigate to="/threats" replace />;

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-6 py-8">
      <Link to="/threats" className="text-sm text-purple-500 hover:text-purple-400">
        ← Ameaças
      </Link>
      <div className="space-y-6 rounded-md bg-zinc-900 p-6 text-white">
        <h1 className="text-3xl font-bold">Editar ameaça</h1>
        {error ? (
          <p role="alert" className="text-red-400">{error}</p>
        ) : threat ? (
          <ThreatForm key={threat.id} threat={threat} onSaved={() => navigate("/threats")} />
        ) : (
          <p className="text-zinc-500">Carregando...</p>
        )}
      </div>
    </main>
  );
}
