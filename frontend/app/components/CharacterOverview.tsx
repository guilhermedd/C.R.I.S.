import type { Character } from "~/types/character";
import { NavLink } from "react-router";
import { Settings, UserRound, Trash2 } from "lucide-react";

type Props = {
    character: Character;
    onSettings?: (character: Character) => void;
    onDelete: (id: string) => Promise<void>;
};

export function CharacterOverview({
    character,
    onSettings,
    onDelete
}: Props) {
    const createdAt = new Date(
        character.created_at
    ).toLocaleDateString("pt-BR");

    return (
        <article
            className="relative flex bg-zinc-900
                       border border-zinc-800 rounded-lg
                       overflow-hidden hover:border-zinc-600
                       transition-colors duration-300"
        >
            {/* Foto do personagem */}
            <div className="w-32 shrink-0 bg-zinc-800
                            flex items-center justify-center
                            overflow-hidden">

                {character.avatar_url ? (
                    <img
                        src={character.avatar_url}
                        alt={character.name}
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <UserRound
                        size={48}
                        className="text-zinc-600"
                    />
                )}
            </div>

            {/* Informações */}
            <div className="flex flex-col flex-1 min-w-0 p-4">

                <div className="flex items-start justify-between gap-2">
                    <h2 className="text-xl font-semibold text-white truncate">
                        {character.name}
                    </h2>

                    <div className="flex items-center gap-2 shrink-0">
                        {onSettings && (
                            <button
                                type="button"
                                title="Configurações"
                                onClick={() => onSettings(character)}
                                className="text-zinc-400 hover:text-white
                                        cursor-pointer transition-colors"
                            >
                                <Settings size={18} />
                            </button>
                        )}

                        <button
                            type="button"
                            title="Excluir personagem"
                            aria-label={`Excluir ${character.name}`}
                            onClick={() => onDelete(character.id)}
                            className="text-zinc-500 hover:text-red-500
                                    cursor-pointer transition-colors"
                        >
                            <Trash2 size={18} />
                        </button>
                    </div>
                </div>

                <p className="text-sm text-zinc-300">
                    {character.character_class || "Sem classe"}

                    {character.subclass &&
                        ` (${character.subclass})`}
                </p>

                <p className="text-xs text-zinc-500 mt-2">
                    Registrado em {createdAt}
                </p>

                {/* Botão de acesso */}
                <div className="flex justify-end mt-auto pt-3">
                    <NavLink
                        to={`/characters/${character.id}`}
                        className="bg-purple-600 hover:bg-purple-700
                                   text-white text-sm font-medium
                                   px-3 py-1.5 rounded-md
                                   transition-colors duration-200"
                    >
                        Acessar ficha
                    </NavLink>
                </div>
            </div>
        </article>
    );
}