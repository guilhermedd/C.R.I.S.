import { useEffect, useState } from "react";
import { Copy, Link as LinkIcon } from "lucide-react";
import { campaignError, createInviteCode, getInviteCode } from "~/services/campaigns";

// Só aparece para o mestre
export default function InviteLink({ campaignId }: { campaignId: string }) {
  const [code, setCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const current = await getInviteCode(campaignId);
        if (!cancelled) setCode(current);
      } catch (err) {
        console.error("Erro ao carregar convite:", err);
        if (!cancelled) setError("Não foi possível carregar o convite.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [campaignId]);

  const link = code && `${window.location.origin}/campaigns/join/${code}`;

  async function handleGenerate() {
    if (code && !window.confirm("Gerar um novo link? O link atual deixará de funcionar.")) return;

    setLoading(true);
    setError(null);
    setCopied(false);
    try {
      setCode(await createInviteCode(campaignId));
    } catch (err) {
      console.error("Erro ao gerar convite:", err);
      setError(campaignError(err, "Não foi possível gerar o link."));
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      setError("Não foi possível copiar. Selecione o link e copie manualmente.");
    }
  }

  return (
    <div className="space-y-3">
      {link && (
        <div className="flex gap-2">
          <input
            readOnly
            value={link}
            aria-label="Link de convite"
            onFocus={(e) => e.target.select()}
            className="w-full min-w-0 rounded-md border border-white/20 bg-zinc-950 px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="flex shrink-0 cursor-pointer items-center gap-2 rounded-md bg-purple-600 px-3 text-sm font-medium hover:bg-purple-700"
          >
            <Copy size={16} />
            {copied ? "Copiado" : "Copiar"}
          </button>
        </div>
      )}
      <button
        type="button"
        disabled={loading}
        onClick={() => void handleGenerate()}
        className={
          link
            ? "cursor-pointer text-sm text-purple-400 hover:text-purple-300 disabled:opacity-50"
            : "flex cursor-pointer items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium hover:bg-purple-700 disabled:opacity-50"
        }
      >
        {!link && <LinkIcon size={16} />}
        {link ? "Gerar um novo link" : "Gerar link de convite"}
      </button>
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
    </div>
  );
}
