import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { CircleAlert, CircleCheck, Download, LoaderCircle, Search } from "lucide-react";
import { Link, Navigate } from "react-router";
import CharacterAvatar from "~/components/CharacterAvatar";
import { convertCrisSheet, crisSummary } from "~/lib/crisImport";
import type { ImportedSheet } from "~/lib/crisImport";
import { useAuth } from "~/services/auth";
import { createBackup, getCrisAccount, parseCrisId, readBackup } from "~/services/cris";
import type { CrisAccount, CrisDocument } from "~/services/cris";
import { saveImportedSheet } from "~/services/importSheet";
import type { PhotoResult } from "~/services/importSheet";
import { getCharacters, getClasses, getOrigins } from "~/services/resources";

type Result =
  | { status: "done"; id: string; sheet: ImportedSheet; photo: PhotoResult }
  | { status: "error"; message: string };

const messageOf = (err: unknown) => {
  const message = (err as { message?: unknown } | null)?.message;
  return typeof message === "string" && message ? message : "Erro inesperado.";
};

const buttonStyle =
  "cursor-pointer rounded-md border border-purple-500 px-4 py-2 text-sm font-bold hover:bg-purple-500/20 disabled:cursor-not-allowed disabled:opacity-50";
const primaryStyle =
  "cursor-pointer rounded-md bg-purple-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50";

export function meta() {
  return [{ title: "Importar ficha · C.R.I.S." }];
}

export default function ImportCharacters() {
  const { user, loading } = useAuth();
  const userId = user?.id;

  const [link, setLink] = useState("");
  const [account, setAccount] = useState<CrisAccount | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState("");
  const [results, setResults] = useState<Record<string, Result>>({});
  const [existing, setExisting] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState<"search" | "import" | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;
    getCharacters(userId)
      .then((list) => setExisting(new Set(list.map((character) => character.name))))
      .catch((err) => console.error("Erro ao buscar agentes:", err)); // só serve para avisar de repetidos
  }, [userId]);

  function show(next: CrisAccount) {
    setAccount(next);
    setSelected(new Set());
    setResults({});
    setFilter("");
  }

  async function handleSearch(event: FormEvent) {
    event.preventDefault();
    const id = parseCrisId(link);
    if (!id) return setError("Cole o link de uma ficha, como crisordemparanormal.com/agente/..., ou só o ID.");

    setBusy("search");
    setError(null);
    try {
      show(await getCrisAccount(id));
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setBusy(null);
    }
  }

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setError(null);
    try {
      show({ characters: readBackup(await file.text()), hidden: 0, homebrews: {}, partial: false });
    } catch (err) {
      setError(messageOf(err));
    } finally {
      input.value = "";
    }
  }

  async function handleImport() {
    if (!userId || !account) return;
    setBusy("import");
    setError(null);
    try {
      const [classes, origins] = await Promise.all([getClasses(), getOrigins()]);

      // Uma por vez, para o resultado de cada ficha aparecer assim que ela termina
      for (const doc of account.characters.filter((d) => selected.has(d.id))) {
        let result: Result;
        try {
          const sheet = convertCrisSheet(doc, classes, origins);
          result = { status: "done", sheet, ...(await saveImportedSheet(userId, sheet)) };
          setExisting((current) => new Set(current).add(sheet.character.name));
        } catch (err) {
          console.error("Erro ao importar ficha:", err);
          result = { status: "error", message: messageOf(err) };
        }
        setResults((current) => ({ ...current, [doc.id]: result }));
        if (result.status === "done") {
          setSelected((current) => new Set([...current].filter((id) => id !== doc.id)));
        }
      }
    } catch (err) {
      setError(`Não foi possível carregar classes e origens: ${messageOf(err)}`);
    } finally {
      setBusy(null);
    }
  }

  function downloadBackup() {
    if (!account) return;
    const backup = createBackup(account.characters, account.homebrews);
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" }),
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `backup-cris-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }

  if (!loading && !user) return <Navigate to="/login" replace />;

  const wanted = filter.trim().toLowerCase();
  const visible = (account?.characters ?? []).filter((doc) => {
    const { name, player, className } = crisSummary(doc);
    return `${name} ${player} ${className}`.toLowerCase().includes(wanted);
  });
  const available = visible.filter((doc) => results[doc.id]?.status !== "done");
  const allSelected = available.length > 0 && available.every((doc) => selected.has(doc.id));
  const homebrewCount = Object.values(account?.homebrews ?? {}).reduce((sum, docs) => sum + docs.length, 0);

  function toggleAll() {
    setSelected((current) => {
      const next = new Set(current);
      for (const doc of available) {
        if (allSelected) next.delete(doc.id);
        else next.add(doc.id);
      }
      return next;
    });
  }

  function toggle(id: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-6 py-8 text-white">
      <Link to="/characters" className="text-sm text-purple-500 hover:text-purple-400">
        ← Meus agentes
      </Link>
      <header className="space-y-2">
        <h1 className="text-5xl font-bold leading-none">Importar do C.R.I.S.</h1>
        <p className="max-w-3xl text-zinc-400">
          Cole o link de um agente público. As outras fichas públicas da mesma conta aparecem
          junto. Nenhuma senha é pedida, e a ficha original não é alterada. Importe fichas de
          outras pessoas só com o consentimento delas.
        </p>
      </header>

      <section className="space-y-3">
        <form onSubmit={handleSearch} className="flex flex-wrap items-end gap-3">
          <label className="min-w-0 flex-1 basis-80 space-y-1">
            <span className="text-sm font-bold">Link do personagem</span>
            <input
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="https://crisordemparanormal.com/agente/..."
              className="w-full rounded-md border border-white/20 bg-zinc-950 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </label>
          <button type="submit" disabled={busy !== null} className={`${primaryStyle} flex items-center gap-2`}>
            {busy === "search" ? <LoaderCircle size={16} className="animate-spin" /> : <Search size={16} />}
            Buscar fichas
          </button>
        </form>
        <label className="block text-sm text-zinc-400">
          Ou abra um backup já salvo:{" "}
          <input
            type="file"
            accept=".json,application/json"
            disabled={busy !== null}
            onChange={(e) => void handleFile(e)}
            className="cursor-pointer file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-zinc-800 file:px-3 file:py-1.5 file:text-white"
          />
        </label>
        {error && <p role="alert" className="text-red-400">{error}</p>}
      </section>

      {account && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold">
              {account.characters.length === 1 ? "1 ficha encontrada" : `${account.characters.length} fichas encontradas`}
            </h2>
            <button type="button" onClick={downloadBackup} className={`${buttonStyle} flex items-center gap-2`}>
              <Download size={16} />
              Salvar backup de todas
            </button>
          </div>
          <p className="text-sm text-zinc-400">
            O backup guarda os dados originais{homebrewCount > 0 && ` e ${homebrewCount} homebrews da conta`},
            e pode ser importado aqui depois que o C.R.I.S. sair do ar. As fotos não entram no arquivo: elas
            são copiadas na importação.
          </p>
          {account.hidden > 0 && (
            <p className="text-sm text-amber-400">
              {account.hidden === 1 ? "1 ficha privada ficou" : `${account.hidden} fichas privadas ficaram`} de
              fora. Para trazê-las, deixe-as públicas no C.R.I.S. e busque de novo.
            </p>
          )}
          {account.partial && (
            <p className="text-sm text-amber-400">
              Não foi possível listar as outras fichas da conta. Use o link de cada uma.
            </p>
          )}

          <div className="flex flex-wrap items-center gap-4">
            <input
              type="search"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filtrar por nome, classe ou jogador"
              aria-label="Filtrar fichas"
              className="min-w-0 flex-1 basis-60 rounded-md border border-white/20 bg-zinc-950 px-3 py-2 text-sm"
            />
            <button type="button" onClick={toggleAll} disabled={available.length === 0 || busy !== null} className={buttonStyle}>
              {allSelected ? "Limpar seleção" : "Selecionar todos"}
            </button>
            <button type="button" onClick={() => void handleImport()} disabled={selected.size === 0 || busy !== null} className={primaryStyle}>
              {busy === "import" ? "Importando..." : `Importar fichas (${selected.size})`}
            </button>
          </div>

          <ul className="space-y-3">
            {visible.map((doc) => (
              <SheetRow
                key={doc.id}
                doc={doc}
                checked={selected.has(doc.id)}
                disabled={busy !== null}
                repeated={existing.has(crisSummary(doc).name)}
                result={results[doc.id]}
                onToggle={() => toggle(doc.id)}
              />
            ))}
          </ul>
          {visible.length === 0 && <p className="text-zinc-500">Nenhuma ficha com esse filtro.</p>}
        </section>
      )}
    </main>
  );
}

function SheetRow({
  doc,
  checked,
  disabled,
  repeated,
  result,
  onToggle,
}: {
  doc: CrisDocument;
  checked: boolean;
  disabled: boolean;
  repeated: boolean;
  result: Result | undefined;
  onToggle: () => void;
}) {
  const { name, player, className, nex, photoUrl } = crisSummary(doc);
  const done = result?.status === "done";

  return (
    <li className={`rounded-md border bg-zinc-900 p-4 ${checked ? "border-purple-500" : "border-zinc-800"}`}>
      <label className={`flex items-center gap-4 ${done ? "" : "cursor-pointer"}`}>
        <input
          type="checkbox"
          checked={checked}
          disabled={disabled || done}
          onChange={onToggle}
          aria-label={`Selecionar ${name}`}
          className={`h-5 w-5 accent-purple-500 ${done ? "invisible" : ""}`}
        />
        <CharacterAvatar name={name} url={photoUrl || null} />
        <span className="min-w-0">
          <strong className="block truncate text-lg">{name}</strong>
          <span className="block truncate text-sm text-zinc-400">
            {className} · NEX {nex}
            {player && ` · ${player}`}
          </span>
          {repeated && !done && (
            <span className="text-sm text-amber-400">Você já tem um agente com este nome</span>
          )}
        </span>
      </label>
      {result && <ResultDetails result={result} />}
    </li>
  );
}

function ResultDetails({ result }: { result: Result }) {
  if (result.status === "error") {
    return (
      <p role="alert" className="mt-3 flex items-start gap-2 text-sm text-red-400">
        <CircleAlert size={18} className="shrink-0" />
        Não foi importada: {result.message}
      </p>
    );
  }

  const { sheet, id, photo } = result;
  const trained = Object.values(sheet.character.skills ?? {}).filter((skill) => skill.training > 0).length;

  return (
    <div role="status" className="mt-4 space-y-3 border-t border-zinc-800 pt-3 text-sm">
      <p className="flex items-start gap-2">
        <CircleCheck size={18} className="shrink-0 text-green-500" />
        <span>
          Importada: 5 atributos, {trained} perícias treinadas, {sheet.rituals.length} rituais,{" "}
          {sheet.abilities.length} habilidades, {sheet.attacks.length} ataques e {sheet.items.length} itens.
        </span>
      </p>
      {photo === "failed" && (
        <p className="text-amber-400">
          A foto não pôde ser copiada. Envie-a de novo clicando no retrato da ficha.
        </p>
      )}
      {sheet.unmapped.length > 0 && (
        <details>
          <summary className="cursor-pointer text-zinc-400">
            {sheet.unmapped.length} informações foram para as Anotações
          </summary>
          <ul className="mt-2 list-inside list-disc text-zinc-300">
            {sheet.unmapped.map((line, i) => <li key={i}>{line}</li>)}
          </ul>
        </details>
      )}
      <p className="flex gap-3">
        <Link to={`/characters/${id}`} target="_blank" className={buttonStyle}>Abrir ficha</Link>
        <Link to={`/characters/${id}/print`} target="_blank" className={buttonStyle}>Salvar PDF</Link>
      </p>
    </div>
  );
}
