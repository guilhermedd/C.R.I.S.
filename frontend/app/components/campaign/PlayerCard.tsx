import { ExternalLink } from "lucide-react";
import CharacterAvatar from "~/components/CharacterAvatar";
import Bar from "~/components/sheet/Bar";
import { useVitals } from "~/lib/useVitals";
import type { Vitals } from "~/lib/useVitals";
import type { CharacterListItem } from "~/types/character";
import { OP2_ATTRIBUTES } from "~/types/op2";
import type { Op2Attribute } from "~/types/op2";

// Agente de um jogador no escudo do mestre
export default function PlayerCard({
  character,
  username,
  onSave,
}: {
  character: CharacterListItem;
  username: string;
  onSave: (changes: Partial<Vitals>) => Promise<void>;
}) {
  const { vitals, change, failed } = useVitals(
    { health: character.health_current, determination: character.determination_current },
    onSave,
  );
  const className = character.op2 ? "Ordem 2" : (character.class?.name ?? "Mundano");

  return (
    <article aria-label={character.name} className="min-w-0 space-y-4 rounded-md border border-zinc-800 bg-zinc-900 p-4">
      <header className="flex items-center gap-4">
        <CharacterAvatar name={character.name} url={character.avatar_url} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-lg font-bold">{character.name}</h3>
          <p className="truncate text-sm text-zinc-400">{username}</p>
          <p className="truncate text-sm">
            {character.path ? `${className} (${character.path.name})` : className} · NEX {character.nex}%
          </p>
        </div>
      </header>

      <Bar label="Vida" color="bg-red-700" current={vitals.health} max={character.health_max} onCurrent={(health) => change({ health })} />
      <Bar label="Determinação" color="bg-cyan-800" current={vitals.determination} max={character.determination_max} onCurrent={(determination) => change({ determination })} />
      {failed && <p role="alert" className="text-sm text-red-400">Não foi possível salvar a mudança.</p>}

      <dl className="flex justify-between text-center text-sm">
        {(character.op2
          ? Object.entries(OP2_ATTRIBUTES).map(
              ([key, { label }]) =>
                [label, `d${character.op2?.attributes[key as Op2Attribute]}`] as const,
            )
          : [
            ["Defesa", character.defense],
            ["Bloqueio", character.block],
            ["Esquiva", character.dodge],
            ["PD / turno", character.pd_per_turn],
          ] as [string, string | number | null][]
        ).map(([label, value]) => (
          <div key={label}>
            <dt className="text-zinc-400">{label}</dt>
            <dd className="text-lg font-bold">{value ?? "—"}</dd>
          </div>
        ))}
      </dl>

      {/* Em outra aba, para o escudo continuar aberto */}
      <a
        href={`/characters/${character.id}`}
        target="_blank"
        rel="noreferrer"
        className="flex items-center justify-center gap-2 rounded-md border border-purple-500 py-2 text-sm font-bold hover:bg-purple-500/20"
      >
        Ver ficha completa
        <ExternalLink size={14} />
      </a>
    </article>
  );
}
