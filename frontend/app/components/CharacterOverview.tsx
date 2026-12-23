import { Link } from "react-router";
import { Trash2, UserRound } from "lucide-react";
import EditionTag from "~/components/EditionTag";
import type { CharacterListItem } from "~/types/character";
import { OP2_PROFILES } from "~/types/op2";

export function CharacterOverview({
  character,
  onDelete,
}: {
  character: CharacterListItem;
  onDelete: (id: string) => Promise<void>;
}) {
  const { op2 } = character;
  const role = op2
    ? [op2.profile && OP2_PROFILES[op2.profile].label, op2.occupation].filter(Boolean).join(", ") || "Sem perfil"
    : [character.class?.name ?? "Mundano", character.path?.name].filter(Boolean).join(", ");

  return (
    <article className="group relative flex min-h-44 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 transition focus-within:border-zinc-500 hover:border-zinc-500">
      <div className={`flex w-32 shrink-0 items-center justify-center ${op2 ? "bg-[#0f3d3a]" : "bg-[#2b0d47]"}`}>
        {character.avatar_url ? (
          <img src={character.avatar_url} alt="" className="h-full w-full object-cover" />
        ) : (
          <UserRound size={48} aria-hidden="true" className="text-white/40" />
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2 p-4">
        <EditionLine op2={Boolean(op2)} level={op2 ? `Nível ${op2.level}` : `NEX ${character.nex}%`} />
        <div className="min-w-0">
          <h2 className="truncate text-3xl font-bold leading-tight">
            {/* O link cobre o cartão inteiro */}
            <Link to={`/characters/${character.id}`} className="after:absolute after:inset-0 focus:outline-none">
              {character.name}
            </Link>
          </h2>
          <p className="truncate text-sm text-zinc-400">{role}</p>
        </div>
        <div className="mt-auto space-y-1.5">
          <Meter label="Vida" color="bg-red-600" value={character.health_current} max={character.health_max} />
          <Meter label="Determinação" color="bg-cyan-600" value={character.determination_current} max={character.determination_max} />
        </div>
      </div>

      <button
        type="button"
        aria-label={`Excluir ${character.name}`}
        title="Excluir agente"
        onClick={() => void onDelete(character.id)}
        className="icon-btn absolute right-2 top-2 z-10 text-zinc-500 hover:text-red-400"
      >
        <Trash2 size={16} />
      </button>
    </article>
  );
}

function EditionLine({ op2, level }: { op2: boolean; level: string }) {
  return (
    <p className="flex items-center gap-2 pr-8 text-sm text-zinc-300">
      <EditionTag op2={op2} />
      {level}
    </p>
  );
}

function Meter({ label, color, value, max }: { label: string; color: string; value: number; max: number }) {
  const width = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div className="flex items-center gap-2 text-xs tabular-nums text-zinc-300">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-800">
        <div className={`h-full ${color}`} style={{ width: `${width}%` }} />
      </div>
      <span className="w-14 text-right">{value}/{max}</span>
    </div>
  );
}
