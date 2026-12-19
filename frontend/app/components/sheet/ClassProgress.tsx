import { useState } from "react";
import type { ReactNode } from "react";
import { ATTRIBUTE_FIELDS } from "~/constants/attributes";
import { attributeIncreaseName, automaticAbilities, pendingCount } from "~/lib/progression";
import type { Pending } from "~/lib/progression";
import type { UpdateSheet } from "~/lib/useCharacterSheet";
import type {
  Ability,
  AttributeKey,
  CharacterWithRelations,
  ClassPower,
  ClassWithDetails,
} from "~/types/character";

const MAX_INCREASE = 5; // um aumento não passa o atributo de 5

type Props = {
  character: CharacterWithRelations;
  details: ClassWithDetails;
  abilities: Ability[];
  pending: Pending;
  update: UpdateSheet;
  readOnly: boolean;
  addAbility: (ability: Pick<Ability, "name" | "category" | "description">) => Promise<void>;
};

// Escolhas liberadas pelo NEX e habilidades que vêm sozinhas da classe e da trilha
export default function ClassProgress({
  character,
  details,
  abilities,
  pending,
  update,
  readOnly,
  addAbility,
}: Props) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const automatic = automaticAbilities(details, character.nex, character.path_id);
  const path = details.paths.find((p) => p.id === character.path_id);

  async function run(action: () => Promise<void>) {
    setSaving(true);
    setError(null);
    try {
      await action();
    } catch (err) {
      console.error("Erro ao salvar escolha:", err);
      setError("Não foi possível salvar a escolha. Tente novamente.");
    } finally {
      setSaving(false);
    }
  }

  const choosePower = (power: ClassPower) =>
    run(() =>
      addAbility({
        name: power.name,
        category: "poder",
        description: power.prerequisite
          ? `${power.description}\n\nPré-requisito: ${power.prerequisite}`
          : power.description,
      }),
    );

  // O registro na lista marca que o aumento daquele NEX já foi usado
  const chooseAttribute = (nex: number, key: AttributeKey, label: string) =>
    run(async () => {
      await addAbility({
        name: `${attributeIncreaseName(nex)}: ${label}`,
        category: "classe",
        description: "",
      });
      update({ [key]: character[key] + 1 });
    });

  // Alguns poderes podem ser escolhidos mais de uma vez; os outros saem da lista
  const availablePowers = details.powers
    .filter(
      (power) =>
        /várias vezes/i.test(power.description) || !abilities.some((a) => a.name === power.name),
    )
    .sort((a, b) => a.position - b.position);

  return (
    <div className="space-y-4">
      {error && <p role="alert" className="text-red-400">{error}</p>}

      {!readOnly && pendingCount(pending) > 0 && (
        <fieldset disabled={saving} className="min-w-0 space-y-5 rounded-md border border-purple-500 p-4">
          <legend className="px-2 font-bold text-purple-400">Escolhas pendentes</legend>

          {pending.path && (
            <Choice title="Escolha sua trilha">
              {[...details.paths]
                .sort((a, b) => a.position - b.position)
                .map((option) => (
                  <Option
                    key={option.id}
                    name={option.name}
                    onChoose={() => update({ path_id: option.id }, { path: option })}
                  >
                    <p>{option.description}</p>
                    {option.requirement && <p>Requisito: {option.requirement}</p>}
                    {[...option.abilities]
                      .sort((a, b) => a.nex - b.nex)
                      .map((ability) => (
                        <p key={ability.id}>
                          <strong>NEX {ability.nex}% - {ability.name}.</strong> {ability.description}
                        </p>
                      ))}
                  </Option>
                ))}
            </Choice>
          )}

          {pending.attributes.map((nex) => (
            <Choice key={nex} title={`Aumento de atributo de NEX ${nex}%: escolha +1`}>
              <div className="flex flex-wrap gap-2">
                {ATTRIBUTE_FIELDS.map(({ key, label }) => (
                  <button
                    key={key}
                    type="button"
                    disabled={character[key] >= MAX_INCREASE}
                    onClick={() => void chooseAttribute(nex, key, label)}
                    className="cursor-pointer rounded-sm bg-purple-500 px-3 py-1.5 text-sm font-bold hover:bg-purple-400 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {label} ({character[key]})
                  </button>
                ))}
              </div>
            </Choice>
          ))}

          {pending.powers > 0 && (
            <Choice
              title={
                pending.powers === 1 ? "Escolha 1 poder" : `Escolha ${pending.powers} poderes`
              }
            >
              {availablePowers.map((power) => (
                <Option key={power.id} name={power.name} onChoose={() => void choosePower(power)}>
                  <p>{power.description}</p>
                  {power.prerequisite && <p>Pré-requisito: {power.prerequisite}</p>}
                </Option>
              ))}
            </Choice>
          )}
        </fieldset>
      )}

      <section className="space-y-2">
        <header className="flex items-center justify-between gap-3">
          <h3 className="font-bold">
            {details.name}
            {path && ` · ${path.name}`}
          </h3>
          {path && !readOnly && (
            <button
              type="button"
              onClick={() => update({ path_id: null }, { path: null })}
              className="cursor-pointer text-sm text-white/60 hover:text-white"
            >
              Mudar trilha
            </button>
          )}
        </header>
        {automatic.length === 0 && <p className="text-white/60">Nenhuma habilidade neste NEX.</p>}
        {automatic.map((ability) => (
          <details key={`${ability.nex}-${ability.name}`} className="rounded-md bg-[#1f1f1f] px-4 py-3">
            <summary className="cursor-pointer font-bold">
              <span className="text-purple-400">NEX {ability.nex}%</span> {ability.name}
            </summary>
            {ability.description && (
              <p className="mt-2 whitespace-pre-line text-sm text-white/80">{ability.description}</p>
            )}
          </details>
        ))}
      </section>
    </div>
  );
}

function Choice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h4 className="font-bold">{title}</h4>
      {children}
    </section>
  );
}

function Option({
  name,
  onChoose,
  children,
}: {
  name: string;
  onChoose: () => void;
  children: ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 rounded-md bg-[#1f1f1f] px-4 py-2">
      <details className="min-w-0 flex-1 py-1">
        <summary className="cursor-pointer font-bold">{name}</summary>
        <div className="mt-2 space-y-2 whitespace-pre-line text-sm text-white/80">{children}</div>
      </details>
      <button
        type="button"
        onClick={onChoose}
        aria-label={`Escolher ${name}`}
        className="shrink-0 cursor-pointer rounded-sm bg-purple-500 px-3 py-1.5 text-sm font-bold hover:bg-purple-400 disabled:opacity-50"
      >
        Escolher
      </button>
    </div>
  );
}
