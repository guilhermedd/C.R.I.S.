import type { CharacterListItem } from "~/types/character";

export default function CharacterSelect({
  characters,
  value,
  disabled,
  onChange,
}: {
  characters: CharacterListItem[];
  value: string | null;
  disabled?: boolean;
  onChange: (characterId: string | null) => void;
}) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-bold">Seu agente</span>
      <select
        value={value ?? ""}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value || null)}
        className="w-full rounded-md border border-white/20 bg-zinc-950 px-3 py-2 disabled:opacity-50"
      >
        <option value="">Nenhum por enquanto</option>
        {characters.map((character) => (
          <option key={character.id} value={character.id}>
            {character.name} ({character.op2 ? "Ordem 2" : (character.class?.name ?? "Mundano")}, NEX {character.nex}%)
          </option>
        ))}
      </select>
    </label>
  );
}
