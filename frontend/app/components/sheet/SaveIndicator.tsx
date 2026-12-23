import type { SaveStatus } from "~/lib/useCharacterSheet";

export default function SaveIndicator({ status, onRetry }: { status: SaveStatus; onRetry: () => void }) {
  if (status === "error") {
    return (
      <p role="alert" className="text-right text-sm text-red-400">
        Não foi possível salvar.{" "}
        <button type="button" onClick={onRetry} className="cursor-pointer underline">
          Tentar de novo
        </button>
      </p>
    );
  }
  return (
    <p className="text-right text-sm text-white/50">
      {status === "saving" ? "Salvando..." : "Tudo salvo"}
    </p>
  );
}
