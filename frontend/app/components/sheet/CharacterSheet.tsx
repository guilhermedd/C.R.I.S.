import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import RollFeed from "~/components/campaign/RollFeed";
import CharacterAvatar from "~/components/CharacterAvatar";
import { automaticAbilities, pendingChoices, pendingCount } from "~/lib/progression";
import { recalculated } from "~/lib/rules";
import { useCampaignRolls } from "~/lib/useCampaignRolls";
import { useDice } from "~/lib/useDice";
import { useCharacterSheet } from "~/lib/useCharacterSheet";
import type { SaveStatus } from "~/lib/useCharacterSheet";
import { getCharacterCampaign, subscribeToCharacters } from "~/services/campaigns";
import { getCharacter, getChildren, getClassWithDetails, insertChild } from "~/services/resources";
import type { Campaign } from "~/types/campaign";
import type { Ability, CharacterWithRelations, ClassWithDetails } from "~/types/character";
import Attributes from "./Attributes";
import CharacterStatus from "./CharacterStatus";
import ClassProgress from "./ClassProgress";
import { RollResult } from "./Dice";
import { LineInput } from "./inputs";
import SheetTabs from "./SheetTabs";
import type { Tab } from "./SheetTabs";
import Skills from "./Skills";

// "readOnly" é a ficha de um jogador aberta pelo mestre
export default function CharacterSheet({
  initial,
  readOnly = false,
}: {
  initial: CharacterWithRelations;
  readOnly?: boolean;
}) {
  const { character, update, receive, status, retry } = useCharacterSheet(initial);
  const [tab, setTab] = useState<Tab>("combat");
  const [gained, setGained] = useState<string[]>([]);
  const { details, abilities, version, error, reload } = useClassData(character);

  const campaign = useCharacterCampaign(character.id);
  const { rolls, live, error: rollsError, ...share } = useCampaignRolls(campaign?.id ?? null);
  const dice = useDice(share);
  useLiveVitals(character.id, campaign !== null, receive);

  const className = character.class?.name ?? "Mundano";
  const pending = details && abilities && pendingChoices(details, character, abilities);
  const pendingTotal = pending && !readOnly ? pendingCount(pending) : 0;

  function handleNex(nex: number) {
    if (details) {
      const namesAt = (value: number) =>
        automaticAbilities(details, value, character.path_id).map((ability) => ability.name);
      const before = namesAt(character.nex);
      setGained(nex > character.nex ? namesAt(nex).filter((name) => !before.includes(name)) : []);
    }
    update({ nex });
  }

  async function addAbility(ability: Pick<Ability, "name" | "category" | "description">) {
    const position = Math.max(0, ...(abilities ?? []).map((a) => a.position)) + 1;
    await insertChild("character_abilities", {
      ...ability,
      cost: "",
      character_id: character.id,
      position,
    });
    await reload(true);
  }

  return (
    <div className="grid gap-8 text-white md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_21rem_minmax(0,1.25fr)] lg:grid-rows-[auto_1fr]">
      {/* "disabled" trava todos os campos e botões de dentro */}
      <fieldset disabled={readOnly} className="contents">
      <header className="flex items-center gap-5 md:col-span-2">
        <CharacterAvatar name={character.name} url={character.avatar_url} />
        <div className="grid min-w-0 flex-1 gap-x-6 gap-y-1 sm:grid-cols-2">
          <LineInput label="Personagem" required value={character.name} onChange={(name) => update({ name })} />
          <LineInput label="Jogador" value={character.player_name ?? ""} onChange={(player_name) => update({ player_name })} />
          <ReadOnlyLine label="Origem" value={character.origin?.name ?? "—"} />
          <ReadOnlyLine
            label="Classe"
            value={character.path ? `${className} (${character.path.name})` : className}
          />
        </div>
      </header>

      <div className="min-w-0 space-y-5 lg:col-start-1">
        <Attributes attributes={character} update={update} />
        <CharacterStatus
          character={character}
          update={update}
          onNex={handleNex}
          onRecalculate={() => update(recalculated(character))}
        />
      </div>

      <Skills character={character} update={update} onRoll={dice.handleRoll} />
      </fieldset>

      <div className="min-w-0 space-y-3 md:col-span-2 lg:col-span-1 lg:col-start-3 lg:row-span-2 lg:row-start-1">
        {readOnly ? (
          <p className="text-right text-sm text-white/50">Ficha de outro jogador: somente leitura</p>
        ) : (
          <SaveIndicator status={status} onRetry={() => void retry()} />
        )}

        {(gained.length > 0 || (pendingTotal > 0 && tab !== "abilities")) && (
          <div role="status" className="space-y-2 rounded-md border border-purple-500 bg-purple-500/10 p-3 text-sm">
            {gained.length > 0 && (
              <p>
                <strong>NEX {character.nex}%:</strong> você ganhou {gained.join(", ")}.
              </p>
            )}
            {pendingTotal > 0 && tab !== "abilities" && (
              <p className="flex items-center justify-between gap-3">
                {pendingTotal === 1
                  ? "Você tem 1 escolha pendente da classe."
                  : `Você tem ${pendingTotal} escolhas pendentes da classe.`}
                <button
                  type="button"
                  onClick={() => setTab("abilities")}
                  className="shrink-0 cursor-pointer rounded-sm bg-purple-500 px-3 py-1 font-bold hover:bg-purple-400"
                >
                  Escolher
                </button>
              </p>
            )}
          </div>
        )}

        <SheetTabs
          character={character}
          update={update}
          readOnly={readOnly}
          onRoll={dice.handleRoll}
          tab={tab}
          onTab={setTab}
          abilitiesVersion={version}
          onAbilitiesChanged={() => void reload(false)}
          classProgress={
            error ? (
              <p role="alert" className="text-red-400">{error}</p>
            ) : (
              details &&
              abilities &&
              pending && (
                <ClassProgress
                  character={character}
                  details={details}
                  abilities={abilities}
                  pending={pending}
                  update={update}
                  readOnly={readOnly}
                  addAbility={addAbility}
                />
              )
            )
          }
        />

        {campaign && (
          <section className="space-y-3 pt-6">
            <h2 className="flex items-baseline justify-between gap-3 border-b border-zinc-800 pb-2 font-bold">
              Lançamentos da campanha
              <Link
                to={`/campaigns/${campaign.id}`}
                className="truncate text-sm font-normal text-purple-400 hover:text-purple-300"
              >
                {campaign.name}
              </Link>
            </h2>
            <RollFeed rolls={rolls} live={live} error={rollsError} />
          </section>
        )}
      </div>

      <RollResult {...dice.result} />
    </div>
  );
}

// Campanha que recebe os lançamentos desta ficha
function useCharacterCampaign(characterId: string) {
  const [campaign, setCampaign] = useState<Pick<Campaign, "id" | "name"> | null>(null);

  useEffect(() => {
    let cancelled = false;
    getCharacterCampaign(characterId)
      .then((found) => !cancelled && setCampaign(found))
      .catch((err) => console.error("Erro ao buscar a campanha do agente:", err)); // a ficha funciona sem ela
    return () => {
      cancelled = true;
    };
  }, [characterId]);

  return campaign;
}

// Em campanha, o mestre pode mudar vida e determinação com a ficha aberta
function useLiveVitals(
  characterId: string,
  inCampaign: boolean,
  receive: (row: Partial<CharacterWithRelations>) => void,
) {
  useEffect(() => {
    if (!inCampaign) return;

    async function catchUp() {
      try {
        const current = await getCharacter(characterId);
        if (current) receive(current);
      } catch (err) {
        console.error("Erro ao atualizar vida e determinação:", err);
      }
    }

    return subscribeToCharacters([characterId], {
      onConnected: () => void catchUp(),
      onChange: receive,
    });
  }, [characterId, inCampaign, receive]);
}

// Detalhes da classe e habilidades já registradas, usados para saber o que o NEX libera.
// "version" muda quando a lista da aba Habilidades precisa ser recarregada.
function useClassData(character: CharacterWithRelations) {
  const { id, class_id: classId } = character;
  const [details, setDetails] = useState<ClassWithDetails | null>(null);
  const [abilities, setAbilities] = useState<Ability[] | null>(null);
  const [version, setVersion] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!classId) return;
    let cancelled = false;

    async function load(wantedClass: string) {
      try {
        const [loadedDetails, loadedAbilities] = await Promise.all([
          getClassWithDetails(wantedClass),
          getChildren("character_abilities", id),
        ]);
        if (cancelled) return;
        setDetails(loadedDetails);
        setAbilities(loadedAbilities);
      } catch (err) {
        console.error("Erro ao carregar progressão da classe:", err);
        if (!cancelled) setError("Não foi possível carregar as habilidades da classe.");
      }
    }

    void load(classId);
    return () => {
      cancelled = true;
    };
  }, [id, classId]);

  const reload = useCallback(
    async (refreshList: boolean) => {
      try {
        setAbilities(await getChildren("character_abilities", id));
      } catch (err) {
        console.error("Erro ao recarregar habilidades:", err);
      }
      if (refreshList) setVersion((current) => current + 1);
    },
    [id],
  );

  return { details, abilities, version, error, reload };
}

function ReadOnlyLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 items-end gap-2">
      <span className="shrink-0 text-xs font-bold uppercase text-white/60">{label}</span>
      <span className="w-full truncate border-b border-white/70 px-0.5">{value}</span>
    </div>
  );
}

function SaveIndicator({ status, onRetry }: { status: SaveStatus; onRetry: () => void }) {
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
