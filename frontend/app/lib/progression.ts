import type { Ability, CharacterWithRelations, ClassWithDetails } from "~/types/character";

export type AutomaticAbility = { nex: number; name: string; description: string };

export type Pending = {
  path: boolean;
  powers: number;
  attributes: number[]; // NEX de cada aumento ainda não escolhido
};

type Gain = { nex: number; text: string; kind: "path" | "power" | "attribute" | "ability" };

const normalize = (text: string) =>
  text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

// "Ataque especial (3 PE, +10)" e "Ataque especial (2 PE, +5)" são a mesma habilidade
const baseName = (text: string) => normalize(text.replace(/\(.*?\)/g, ""));

const HINTS: Record<string, string> = {
  "grau de treinamento": "Aumente o Treino das perícias na tabela da ficha.",
  versatilidade: "Registre a sua escolha em Nova Habilidade.",
};

function kindOf(text: string): Gain["kind"] {
  const name = normalize(text);
  if (name.startsWith("habilidade de trilha")) return "path";
  if (name.startsWith("poder de")) return "power";
  if (name.startsWith("aumento de atributo")) return "attribute";
  return "ability";
}

// Lê a tabela da classe; uma linha pode ter mais de um ganho, separados por vírgula
function gainsUpTo(details: ClassWithDetails, nex: number): Gain[] {
  return [...details.progression]
    .filter((row) => row.nex <= nex)
    .sort((a, b) => a.nex - b.nex)
    .flatMap((row) =>
      row.gains
        .split(/,(?![^()]*\))/)
        .map((text) => text.trim())
        .filter(Boolean)
        .map((text) => ({
          nex: row.nex,
          text: text.charAt(0).toUpperCase() + text.slice(1),
          kind: kindOf(text),
        })),
    );
}

// Habilidades que o personagem tem só por causa do NEX e da trilha
export function automaticAbilities(
  details: ClassWithDetails,
  nex: number,
  pathId: string | null,
): AutomaticAbility[] {
  const latest = new Map<string, AutomaticAbility>(); // a versão nova substitui a antiga
  for (const gain of gainsUpTo(details, nex)) {
    if (gain.kind !== "ability") continue;
    const base = baseName(gain.text);
    const ability = details.abilities.find((a) => normalize(a.name) === base);
    latest.set(base, {
      nex: gain.nex,
      name: gain.text,
      description: ability?.description ?? HINTS[base] ?? "",
    });
  }

  const path = details.paths.find((p) => p.id === pathId);
  const pathAbilities = (path?.abilities ?? []).filter((ability) => ability.nex <= nex);

  return [...latest.values(), ...pathAbilities]
    .map(({ nex: gainedAt, name, description }) => ({ nex: gainedAt, name, description }))
    .sort((a, b) => a.nex - b.nex);
}

export const attributeIncreaseName = (nex: number) => `Aumento de atributo (NEX ${nex}%)`;

// Escolhas que o NEX atual já liberou e o jogador ainda não fez
export function pendingChoices(
  details: ClassWithDetails,
  character: CharacterWithRelations,
  abilities: Ability[],
): Pending {
  const gains = gainsUpTo(details, character.nex);
  const powerSlots = gains.filter((gain) => gain.kind === "power").length;
  const powersChosen = abilities.filter((ability) => ability.category === "poder").length;

  return {
    path: !character.path_id && details.paths.length > 0 && gains.some((g) => g.kind === "path"),
    powers: details.powers.length > 0 ? Math.max(0, powerSlots - powersChosen) : 0,
    attributes: gains
      .filter((gain) => gain.kind === "attribute")
      .map((gain) => gain.nex)
      .filter((nex) => !abilities.some((a) => a.name.startsWith(attributeIncreaseName(nex)))),
  };
}

export const pendingCount = (pending: Pending) =>
  Number(pending.path) + pending.powers + pending.attributes.length;
