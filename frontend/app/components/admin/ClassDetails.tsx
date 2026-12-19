import type { ReactNode } from "react";
import type { ClassWithDetailsInsert } from "~/types/character";
import { NumberField, TextAreaField, TextField } from "./fields";

// Linhas em edição: tudo é texto até salvar
type Row = { key: number };
type ProgressionRow = Row & { nex: string; gains: string };
type AbilityRow = Row & { name: string; description: string };
type PowerRow = AbilityRow & { prerequisite: string };
type PathAbilityRow = AbilityRow & { nex: string };
type PathRow = AbilityRow & { requirement: string; abilities: PathAbilityRow[] };

export type ClassDetails = {
  progression: ProgressionRow[];
  abilities: AbilityRow[];
  powers: PowerRow[];
  paths: PathRow[];
};

export const emptyDetails: ClassDetails = {
  progression: [],
  abilities: [],
  powers: [],
  paths: [],
};

const MAX_NEX = 99; // limite do banco

let lastKey = 0;
export const nextKey = () => ++lastKey;

/* ---------- Validação ---------- */

function text(value: string, label: string) {
  const trimmed = value.trim();
  if (!trimmed) throw new Error(`Preencha o campo "${label}".`);
  return trimmed;
}

// O banco aceita só um registro por NEX na progressão e em cada trilha
function checkUnique(values: (string | number)[], message: (value: string | number) => string) {
  const repeated = values.find((value, i) => values.indexOf(value) !== i);
  if (repeated !== undefined) throw new Error(message(repeated));
}

export function parseDetails(
  details: ClassDetails,
): Pick<ClassWithDetailsInsert, "progression" | "abilities" | "powers" | "paths"> {
  const progression = details.progression.map((row) => ({
    nex: Number(row.nex),
    gains: text(row.gains, "Ganhos"),
  }));
  checkUnique(progression.map((p) => p.nex), (nex) => `A progressão tem mais de um NEX ${nex}%.`);

  const abilities = details.abilities.map((row) => ({
    name: text(row.name, "Nome da habilidade"),
    description: text(row.description, "Descrição da habilidade"),
  }));

  const powers = details.powers.map((row) => ({
    name: text(row.name, "Nome do poder"),
    description: text(row.description, "Descrição do poder"),
    prerequisite: row.prerequisite.trim() || null,
  }));

  const paths = details.paths.map((row) => {
    const name = text(row.name, "Nome da trilha");
    const pathAbilities = row.abilities.map((ability) => ({
      nex: Number(ability.nex),
      name: text(ability.name, "Nome da habilidade"),
      description: text(ability.description, "Descrição da habilidade"),
    }));
    checkUnique(
      pathAbilities.map((a) => a.nex),
      (nex) => `A trilha "${name}" tem mais de uma habilidade em NEX ${nex}%.`,
    );

    return {
      name,
      description: text(row.description, "Descrição da trilha"),
      requirement: row.requirement.trim() || null,
      abilities: pathAbilities,
    };
  });
  checkUnique(paths.map((p) => p.name), (name) => `Há mais de uma trilha chamada "${name}".`);

  return { progression, abilities, powers, paths };
}

/* ---------- Listas ---------- */

type EditorProps<T> = { rows: T[]; onChange: (rows: T[]) => void };

export function ListEditor<T extends Row>({
  title,
  itemLabel,
  addLabel,
  rows,
  onChange,
  createRow,
  children,
}: EditorProps<T> & {
  title: string;
  itemLabel: string;
  addLabel: string;
  createRow: () => T;
  children: (row: T, update: (changes: Partial<T>) => void) => ReactNode;
}) {
  return (
    <section className="space-y-3 border-t border-white/20 pt-4">
      <h2 className="text-lg font-bold">{title}</h2>

      {rows.map((row, i) => (
        <div
          key={row.key}
          role="group"
          aria-label={`${itemLabel} ${i + 1}`}
          className="space-y-3 rounded-md border border-white/10 bg-white/5 p-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm text-white/60">
              {itemLabel} {i + 1}
            </span>
            <button
              type="button"
              onClick={() => onChange(rows.filter((r) => r.key !== row.key))}
              aria-label={`Remover ${itemLabel.toLowerCase()} ${i + 1}`}
              className="cursor-pointer text-sm text-red-400 hover:text-red-300"
            >
              Remover
            </button>
          </div>

          {children(row, (changes) =>
            onChange(rows.map((r) => (r.key === row.key ? { ...r, ...changes } : r))),
          )}
        </div>
      ))}

      <button
        type="button"
        onClick={() => onChange([...rows, createRow()])}
        className="cursor-pointer rounded-sm bg-white/10 px-4 py-2 text-sm font-bold transition hover:bg-white/20"
      >
        + {addLabel}
      </button>
    </section>
  );
}

export function ProgressionEditor(props: EditorProps<ProgressionRow>) {
  return (
    <ListEditor
      {...props}
      title="Progressão por NEX"
      itemLabel="Nível"
      addLabel="Adicionar nível"
      createRow={() => ({ key: nextKey(), nex: "", gains: "" })}
    >
      {(row, update) => (
        <div className="grid gap-4 sm:grid-cols-[8rem_1fr]">
          <NumberField label="NEX (%)" max={MAX_NEX} value={row.nex} onChange={(nex) => update({ nex })} />
          <TextField label="Ganhos" required value={row.gains} onChange={(gains) => update({ gains })} />
        </div>
      )}
    </ListEditor>
  );
}

export function AbilitiesEditor(props: EditorProps<AbilityRow>) {
  return (
    <ListEditor
      {...props}
      title="Habilidades da classe"
      itemLabel="Habilidade"
      addLabel="Adicionar habilidade"
      createRow={() => ({ key: nextKey(), name: "", description: "" })}
    >
      {(row, update) => (
        <>
          <TextField label="Nome" required value={row.name} onChange={(name) => update({ name })} />
          <TextAreaField label="Descrição" required rows={3} value={row.description} onChange={(description) => update({ description })} />
        </>
      )}
    </ListEditor>
  );
}

export function PowersEditor(props: EditorProps<PowerRow>) {
  return (
    <ListEditor
      {...props}
      title="Poderes"
      itemLabel="Poder"
      addLabel="Adicionar poder"
      createRow={() => ({ key: nextKey(), name: "", description: "", prerequisite: "" })}
    >
      {(row, update) => (
        <>
          <TextField label="Nome" required value={row.name} onChange={(name) => update({ name })} />
          <TextAreaField label="Descrição" required rows={3} value={row.description} onChange={(description) => update({ description })} />
          <TextField label="Pré-requisito (opcional)" value={row.prerequisite} onChange={(prerequisite) => update({ prerequisite })} />
        </>
      )}
    </ListEditor>
  );
}

export function PathsEditor(props: EditorProps<PathRow>) {
  return (
    <ListEditor
      {...props}
      title="Trilhas"
      itemLabel="Trilha"
      addLabel="Adicionar trilha"
      createRow={() => ({ key: nextKey(), name: "", description: "", requirement: "", abilities: [] })}
    >
      {(row, update) => (
        <>
          <TextField label="Nome" required value={row.name} onChange={(name) => update({ name })} />
          <TextAreaField label="Descrição" required rows={3} value={row.description} onChange={(description) => update({ description })} />
          <TextField label="Requisito (opcional)" value={row.requirement} onChange={(requirement) => update({ requirement })} />
          <PathAbilitiesEditor rows={row.abilities} onChange={(abilities) => update({ abilities })} />
        </>
      )}
    </ListEditor>
  );
}

function PathAbilitiesEditor(props: EditorProps<PathAbilityRow>) {
  return (
    <ListEditor
      {...props}
      title="Habilidades da trilha"
      itemLabel="Habilidade da trilha"
      addLabel="Adicionar habilidade da trilha"
      createRow={() => ({ key: nextKey(), nex: "", name: "", description: "" })}
    >
      {(row, update) => (
        <>
          <div className="grid gap-4 sm:grid-cols-[8rem_1fr]">
            <NumberField label="NEX (%)" max={MAX_NEX} value={row.nex} onChange={(nex) => update({ nex })} />
            <TextField label="Nome" required value={row.name} onChange={(name) => update({ name })} />
          </div>
          <TextAreaField label="Descrição" required rows={3} value={row.description} onChange={(description) => update({ description })} />
        </>
      )}
    </ListEditor>
  );
}
