import { useEffect, useState } from "react";
import { getCharacters, deleteCharacter } from "~/services/resources";
import { useAuth } from "~/services/auth";
import { Navigate, NavLink } from "react-router";
import {
    CircleAlert,
    Plus,
    Users,
    LoaderCircle
} from "lucide-react";

import { CharacterOverview } from "~/components/CharacterOverview";
import type { CharacterListItem } from "~/types/character";

const MAX_CHARACTERS = 15;

export default function Characters() {
    const { user, loading } = useAuth();

    const [characters, setCharacters] = useState<CharacterListItem[]>([]);
    const [error, setError] = useState("");
    const [fetching, setFetching] = useState(true);

    const userId = user?.id;

    async function handleDelete(id: string) {
        const confirmed = window.confirm(
            "Tem certeza que deseja excluir este agente?"
        );

        if (!confirmed) return;

        setError("");

        try {
            await deleteCharacter(id);

            setCharacters((previous) =>
                previous.filter((character) => character.id !== id)
            );
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Erro ao excluir personagem"
            );
        }
    }

    useEffect(() => {
        if (!userId) return;

        let cancelled = false;

        async function loadCharacters(id: string) {
            setFetching(true);
            setError("");
            setCharacters([]);

            try {
                const data = await getCharacters(id);

                if (!cancelled) {
                    setCharacters(data);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Erro ao buscar personagens"
                    );
                }
            } finally {
                if (!cancelled) {
                    setFetching(false);
                }
            }
        }

        void loadCharacters(userId);

        return () => {
            cancelled = true;
        };

    }, [userId]);

    if (loading) {
        return (
            <div className="flex justify-center items-center py-20">
                <LoaderCircle className="animate-spin text-purple-500" />
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return (
        <main className="max-w-7xl mx-auto px-6 py-10">

            {/* Cabeçalho */}
            <header className="flex flex-wrap items-center
                               justify-between gap-4 mb-8">

                <div>
                    <h1 className="text-3xl font-bold tracking-tight">
                        Meus agentes
                    </h1>

                    <p className="text-zinc-400 text-sm mt-1">
                        Gerencie suas fichas de personagens.
                    </p>
                </div>

                <NavLink
                    to="/characters/new"
                    className="flex items-center gap-2
                               bg-purple-600 hover:bg-purple-700
                               text-white font-medium text-sm
                               px-4 py-3 rounded-lg
                               transition-colors duration-200"
                >
                    <Plus size={18} />
                    Criar agente
                </NavLink>

            </header>

            <hr className="border-zinc-800 mb-6" />

            {/* Contador de personagens */}
            <div className="flex items-center
                            justify-between mb-6">

                <div>
                    <div className="flex items-center gap-2">
                        <Users
                            size={18}
                            className="text-zinc-400"
                        />

                        <h2 className="font-semibold">
                            Agentes: {characters.length}/{MAX_CHARACTERS}
                        </h2>
                    </div>

                    <div className="w-32 h-1 bg-zinc-800
                                    rounded-full mt-3 overflow-hidden">

                        <div
                            className="h-full bg-purple-500
                                       rounded-full transition-all"
                            style={{
                                width: `${Math.min(
                                    characters.length / MAX_CHARACTERS * 100,
                                    100
                                )}%`
                            }}
                        />

                    </div>
                </div>

                <span className="text-xs text-zinc-500">
                    {characters.length} personagens
                </span>

            </div>

            {/* Carregamento */}
            {fetching && (
                <div className="grid grid-cols-1
                                md:grid-cols-2 xl:grid-cols-3 gap-6">

                    {[1, 2, 3].map((id) => (
                        <div
                            key={id}
                            className="flex h-36 bg-zinc-900
                                       border border-zinc-800
                                       rounded-lg overflow-hidden
                                       animate-pulse"
                        >
                            <div className="w-32 bg-zinc-800" />

                            <div className="flex-1 p-4 space-y-3">
                                <div className="h-5 w-3/4
                                                bg-zinc-800 rounded" />

                                <div className="h-3 w-1/2
                                                bg-zinc-800 rounded" />

                                <div className="h-3 w-2/3
                                                bg-zinc-800 rounded" />
                            </div>
                        </div>
                    ))}

                </div>
            )}

            {/* Erros */}
            {error && (
                <div
                    role="alert"
                    className="flex items-center gap-3
                               bg-red-500/10 border border-red-500/40
                               text-red-400 rounded-lg p-4 text-sm"
                >
                    <CircleAlert
                        size={20}
                        className="shrink-0"
                    />

                    <span>{error}</span>
                </div>
            )}

            {/* Lista de personagens */}
            {!fetching && !error && (
                <div className="grid grid-cols-1
                                md:grid-cols-2 xl:grid-cols-3 gap-6">

                    {characters.map((character) => (
                        <CharacterOverview
                            key={character.id}
                            character={character}
                            onDelete={handleDelete}
                        />
                    ))}

                    {/* Card para criar personagem */}
                    {characters.length < MAX_CHARACTERS && (
                        <NavLink
                            to="/characters/new"
                            className="min-h-36 flex flex-col
                                       items-center justify-center gap-2
                                       rounded-lg border border-dashed
                                       border-zinc-700 text-zinc-500
                                       hover:border-purple-500
                                       hover:text-purple-400
                                       hover:bg-purple-500/5
                                       transition-colors duration-200"
                        >
                            <Plus size={28} />

                            <span className="text-sm font-medium">
                                Novo agente
                            </span>
                        </NavLink>
                    )}

                </div>
            )}

        </main>
    );
}
