import { useEffect, useState } from "react";
import { getCharacters, deleteCharacter } from "~/services/resources";
import { useAuth } from "~/services/auth";
import { Link, Navigate } from "react-router";
import {
    CircleAlert,
    Download,
    LoaderCircle,
    Plus,
    Search,
} from "lucide-react";

import { CharacterOverview } from "~/components/CharacterOverview";
import { plain } from "~/components/sheet/Catalog";
import type { CharacterListItem } from "~/types/character";

const MAX_CHARACTERS = 15;
const EDITIONS = [["all", "Todas"], ["1", "Ordem 1"], ["2", "Ordem 2"]] as const;
type Edition = (typeof EDITIONS)[number][0];

export function meta() {
  return [{ title: "Meus agentes · C.R.I.S." }];
}

export default function Characters() {
    const { user, loading } = useAuth();

    const [characters, setCharacters] = useState<CharacterListItem[]>([]);
    const [error, setError] = useState("");
    const [fetching, setFetching] = useState(true);
    const [search, setSearch] = useState("");
    const [edition, setEdition] = useState<Edition>("all");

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

    const query = plain(search.trim());
    const found = characters.filter(
        (character) =>
            plain(character.name).includes(query) &&
            (edition === "all" || (edition === "2") === Boolean(character.op2)),
    );

    return (
        <main className="mx-auto w-full max-w-[90rem] space-y-6 px-6 py-10">
            <header className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-5xl font-bold leading-none">Meus agentes</h1>
                    {!fetching && !error && (
                        <p className="mt-2 text-zinc-400">
                            {characters.length} de {MAX_CHARACTERS} fichas
                        </p>
                    )}
                </div>
                <div className="flex flex-wrap gap-2">
                    <Link to="/characters/import" className="btn-ghost">
                        <Download size={16} aria-hidden="true" />
                        Importar
                    </Link>
                    <Link to="/characters/new" className="btn-primary">
                        <Plus size={16} aria-hidden="true" />
                        Criar agente
                    </Link>
                </div>
            </header>

            {characters.length > 0 && (
                <div className="flex flex-wrap items-center gap-3">
                    <label className="field flex max-w-xs items-center gap-2">
                        <Search size={16} aria-hidden="true" className="text-zinc-400" />
                        <input
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Buscar agente"
                            aria-label="Buscar agente"
                            className="min-w-0 flex-1 bg-transparent focus:outline-none"
                        />
                    </label>
                    <div role="group" aria-label="Edição" className="flex gap-2">
                        {EDITIONS.map(([value, label]) => (
                            <button key={value} type="button" aria-pressed={edition === value} onClick={() => setEdition(value)} className="chip">
                                {label}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {error && (
                <p role="alert" className="flex items-center gap-3 rounded-lg bg-red-500/10 p-4 text-sm text-red-300">
                    <CircleAlert size={20} aria-hidden="true" className="shrink-0" />
                    {error}
                </p>
            )}

            {fetching ? (
                <div aria-label="Carregando agentes" className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {[1, 2, 3].map((id) => (
                        <div key={id} className="h-44 animate-pulse rounded-xl bg-zinc-900" />
                    ))}
                </div>
            ) : (
                !error && (
                    <>
                        {characters.length > 0 && found.length === 0 && (
                            <p className="py-10 text-center text-zinc-400">Nenhum agente encontrado.</p>
                        )}
                        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                            {found.map((character) => (
                                <CharacterOverview key={character.id} character={character} onDelete={handleDelete} />
                            ))}
                            {characters.length < MAX_CHARACTERS && (
                                <Link
                                    to="/characters/new"
                                    className="flex min-h-44 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-zinc-600 font-semibold text-zinc-300 transition hover:border-purple-500 hover:text-white"
                                >
                                    <Plus size={28} aria-hidden="true" />
                                    {characters.length === 0 ? "Criar o primeiro agente" : "Novo agente"}
                                </Link>
                            )}
                        </div>
                    </>
                )
            )}
        </main>
    );
}
