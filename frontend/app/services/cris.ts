// Leitura das fichas públicas do C.R.I.S. original (crisordemparanormal.com).
// Usa a mesma API pública que o site deles; nenhuma senha é pedida e nada é alterado lá.

const DOCUMENTS =
  "https://firestore.googleapis.com/v1/projects/cris-ordem-paranormal/databases/(default)/documents";
const TIMEOUT = 20_000;

// Vem de fora: nada aqui tem formato garantido (ver lib/crisImport.ts)
export type CrisDocument = Record<string, unknown> & { id: string };

export type CrisBackup = {
  source: "cris";
  version: 1;
  exportedAt: string;
  campaigns: { characters: CrisDocument[] }[];
  ownCharacters: CrisDocument[];
  homebrews?: Record<string, CrisDocument[]>;
};

type FirestoreValue = Record<string, unknown>;
type FirestoreDocument = { name: string; fields?: Record<string, FirestoreValue> };

function decode(value: FirestoreValue): unknown {
  if ("integerValue" in value || "doubleValue" in value) {
    return Number(value.integerValue ?? value.doubleValue);
  }
  if ("arrayValue" in value) {
    const { values = [] } = value.arrayValue as { values?: FirestoreValue[] };
    return values.map(decode);
  }
  if ("mapValue" in value) {
    return decodeFields((value.mapValue as { fields?: Record<string, FirestoreValue> }).fields);
  }
  if ("nullValue" in value) return null;
  return Object.values(value)[0]; // texto, booleano, data ou referência
}

const decodeFields = (fields: Record<string, FirestoreValue> = {}) =>
  Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, decode(value)]));

const decodeDocument = (doc: FirestoreDocument): CrisDocument => ({
  ...decodeFields(doc.fields),
  id: doc.name.split("/").pop() ?? "",
});

// Aceita o link inteiro da ficha ou só o ID
export function parseCrisId(text: string): string | null {
  const clean = text.trim();
  const fromLink = /\/agente\/([\w-]+)/.exec(clean)?.[1];
  if (fromLink) return fromLink;
  return /^[\w-]{10,64}$/.test(clean) ? clean : null;
}

async function request(path: string, body?: unknown): Promise<Response> {
  try {
    return await fetch(`${DOCUMENTS}${path}`, {
      signal: AbortSignal.timeout(TIMEOUT),
      ...(body !== undefined && {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
    });
  } catch {
    throw new Error("O C.R.I.S. não respondeu. Ele pode já ter saído do ar.");
  }
}

async function queryByOwner(collection: string, uid: string): Promise<CrisDocument[]> {
  const response = await request(":runQuery", {
    structuredQuery: {
      from: [{ collectionId: collection }],
      where: {
        fieldFilter: { field: { fieldPath: "uid" }, op: "EQUAL", value: { stringValue: uid } },
      },
    },
  });
  if (!response.ok) throw new Error(`${collection}: HTTP ${response.status}`);
  const rows = (await response.json()) as { document?: FirestoreDocument }[];
  return rows.flatMap((row) => (row.document ? [decodeDocument(row.document)] : []));
}

const HOMEBREWS = ["homebrewItems", "homebrewPowers", "homebrewRituals", "homebrewCreatures"];

export type CrisAccount = {
  characters: CrisDocument[];
  hidden: number; // fichas privadas, que ficam de fora
  homebrews: Record<string, CrisDocument[]>; // só para o backup
  partial: boolean; // não deu para listar as outras fichas da conta
};

// Um link basta: as outras fichas públicas da mesma conta vêm junto
export async function getCrisAccount(characterId: string): Promise<CrisAccount> {
  const response = await request(`/characters/${encodeURIComponent(characterId)}`);
  if (response.status === 404) throw new Error("Ficha não encontrada no C.R.I.S. Confira o link.");
  if (response.status === 403) throw new Error("Esta ficha é privada. Deixe-a pública no C.R.I.S. e tente de novo.");
  if (!response.ok) throw new Error(`O C.R.I.S. recusou a leitura (HTTP ${response.status}).`);

  const linked = decodeDocument((await response.json()) as FirestoreDocument);
  if (linked.private === true) {
    throw new Error("Esta ficha é privada. Deixe-a pública no C.R.I.S. e tente de novo.");
  }

  const uid = typeof linked.uid === "string" ? linked.uid : "";
  if (!uid) return { characters: [linked], hidden: 0, homebrews: {}, partial: true };

  const [owned, ...extras] = await Promise.allSettled(
    ["characters", ...HOMEBREWS].map((collection) => queryByOwner(collection, uid)),
  );
  const all = owned.status === "fulfilled" ? owned.value : [];
  const visible = all.filter((doc) => doc.private !== true);

  return {
    characters: visible.some((doc) => doc.id === linked.id) ? visible : [linked, ...visible],
    hidden: all.length - visible.length,
    homebrews: Object.fromEntries(
      HOMEBREWS.map((name, i) => {
        const result = extras[i];
        const docs = result.status === "fulfilled" ? result.value : [];
        return [name, docs.filter((doc) => doc.private !== true)];
      }),
    ),
    partial: owned.status === "rejected",
  };
}

export const createBackup = (
  characters: CrisDocument[],
  homebrews: Record<string, CrisDocument[]>,
): CrisBackup => ({
  source: "cris",
  version: 1,
  exportedAt: new Date().toISOString(),
  campaigns: [],
  ownCharacters: characters,
  homebrews,
});

const isDocument = (value: unknown): value is CrisDocument =>
  typeof value === "object" && value !== null && !Array.isArray(value) && "attributes" in value;

const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

// Lê um backup salvo por esta página (ou no mesmo formato, com fichas dentro de campanhas)
export function readBackup(text: string): CrisDocument[] {
  let data: Partial<CrisBackup> | null = null;
  try {
    data = JSON.parse(text) as Partial<CrisBackup> | null;
  } catch {
    // cai no erro abaixo
  }
  if (data?.source !== "cris") throw new Error("Este arquivo não é um backup do C.R.I.S.");

  const found = [
    ...list(data.ownCharacters),
    ...list(data.campaigns).flatMap((c) => list((c as { characters?: unknown } | null)?.characters)),
  ].filter(isDocument);
  if (found.length === 0) throw new Error("Não há fichas neste arquivo.");

  return found.map((doc, i) => ({ ...doc, id: typeof doc.id === "string" && doc.id ? doc.id : `arquivo-${i}` }));
}

const PHOTO_HOSTS = ["firebasestorage.googleapis.com", "storage.googleapis.com"];
const MAX_PHOTO = 5 * 1024 * 1024;
const PHOTO_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];

// A foto fica no servidor do C.R.I.S. e some com ele, por isso precisa ser copiada.
// Devolve null quando não dá para baixar.
export async function downloadCrisPhoto(url: string): Promise<File | null> {
  try {
    const { protocol, hostname } = new URL(url);
    if (protocol !== "https:" || !PHOTO_HOSTS.includes(hostname)) return null;
    const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT) });
    if (!response.ok) return null;
    const blob = await response.blob();
    if (blob.size === 0 || blob.size > MAX_PHOTO || !PHOTO_TYPES.includes(blob.type)) return null;
    return new File([blob], "foto", { type: blob.type });
  } catch {
    return null;
  }
}
