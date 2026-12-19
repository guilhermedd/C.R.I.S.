import { useState } from "react";
import ImageField from "~/components/ImageField";
import { parseTest, rollExpression } from "~/lib/dice";
import { imageUrl } from "~/services/images";
import { saveThreat } from "~/services/threats";
import { ATTRIBUTE_LABELS } from "~/types/character";
import type { AttributeKey } from "~/types/character";
import { ACTION_TYPES } from "~/types/threat";
import type { Threat, ThreatAction, ThreatPower, ThreatSkill, ThreatValues } from "~/types/threat";
import { ListEditor, nextKey } from "./ClassDetails";
import { AdminForm, NumberField, SelectField, TextAreaField, TextField } from "./fields";

const NUMBERS = [
  "vd", "health_max", "determination_max", "defense", "movement_meters",
  "strength", "agility", "intellect", "presence", "vigor",
] as const;
const TEXTS = [
  "name", "kind", "size", "senses", "secondary_elements", "resistances",
  "vulnerabilities", "immunities", "disturbing_presence", "description",
] as const;
const COMMON_SKILLS = ["Percepção", "Iniciativa", "Fortitude", "Reflexos", "Vontade"];

type NumberKey = (typeof NUMBERS)[number];
type TextKey = (typeof TEXTS)[number];
type Keyed<T> = T & { key: number };

// Em edição, tudo é texto até salvar
type Draft = Record<NumberKey | TextKey, string> & {
  skills: Keyed<ThreatSkill>[];
  actions: Keyed<ThreatAction>[];
  powers: Keyed<ThreatPower>[];
};

const keyed = <T,>(rows: T[]): Keyed<T>[] => rows.map((row) => ({ ...row, key: nextKey() }));

function toDraft(threat?: Threat): Draft {
  const defaults: Partial<Record<NumberKey, number>> = { health_max: 1, defense: 10, movement_meters: 9 };
  return {
    ...(Object.fromEntries([
      ...NUMBERS.map((key) => [key, String(threat?.[key] ?? defaults[key] ?? 0)]),
      ...TEXTS.map((key) => [key, threat?.[key] ?? ""]),
    ]) as Record<NumberKey | TextKey, string>),
    skills: keyed(threat?.skills ?? COMMON_SKILLS.map((name) => ({ name, test: "" }))),
    actions: keyed(threat?.actions ?? []),
    powers: keyed(threat?.powers ?? []),
  };
}

function testText(value: string, label: string) {
  const test = value.replace(/\s+/g, "").toLowerCase();
  if (test && !parseTest(test)) throw new Error(`Escreva o teste de ${label} como 6d20+25.`);
  return test;
}

function parse(draft: Draft): ThreatValues {
  const numbers = Object.fromEntries(NUMBERS.map((key) => [key, Number(draft[key])]));
  const texts = Object.fromEntries(TEXTS.map((key) => [key, draft[key].trim()]));
  if (!texts.name) throw new Error('Preencha o campo "Nome".');
  if (numbers.health_max < 1) throw new Error("A vida precisa ser maior que zero.");

  return {
    ...(numbers as Record<NumberKey, number>),
    ...(texts as Record<TextKey, string>),
    // Perícia sem teste fica de fora: as mais comuns já vêm na lista
    skills: draft.skills
      .map(({ name, test }) => ({ name: name.trim(), test: testText(test, name) }))
      .filter((skill) => skill.name && skill.test),
    actions: draft.actions.map(({ type, name, test, damage, description }) => {
      const cleanDamage = damage.replace(/\s+/g, "").toLowerCase();
      if (cleanDamage && !rollExpression("", cleanDamage))
        throw new Error(`Escreva o dano de ${name} como 4d8+10.`);
      return {
        type,
        name: name.trim(),
        test: testText(test, name),
        damage: cleanDamage,
        description: description.trim(),
      };
    }),
    powers: draft.powers.map(({ name, description }) => ({
      name: name.trim(),
      description: description.trim(),
    })),
  };
}

// Sem "threat", cadastra uma nova
export default function ThreatForm({ threat, onSaved }: { threat?: Threat; onSaved?: () => void }) {
  const [draft, setDraft] = useState(() => toDraft(threat));
  const [image, setImage] = useState<File | null>(null);
  const [version, setVersion] = useState(0); // limpa a escolha de imagem depois de salvar

  const set = (changes: Partial<Draft>) => setDraft((current) => ({ ...current, ...changes }));
  const bind = (key: NumberKey | TextKey) => ({
    value: draft[key],
    onChange: (value: string) => set({ [key]: value }),
  });

  async function handleSave() {
    const saved = await saveThreat(parse(draft), image, threat);
    if (!threat) {
      setDraft(toDraft());
      setImage(null);
      setVersion((current) => current + 1);
    }
    onSaved?.();
    return `Ameaça "${saved.name}" ${threat ? "salva" : "adicionada"}.`;
  }

  return (
    <AdminForm submitLabel={threat ? "Salvar ameaça" : "Adicionar ameaça"} onSave={handleSave}>
      <TextField label="Nome" required {...bind("name")} />
      <div className="grid gap-4 sm:grid-cols-3">
        <NumberField label="VD" {...bind("vd")} />
        <TextField label="Tipo ou elemento (ex.: Relíquia)" {...bind("kind")} />
        <TextField label="Tamanho (ex.: Médio)" {...bind("size")} />
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <NumberField label="Vida" {...bind("health_max")} />
        <NumberField label="Determinação (0 = não usa)" {...bind("determination_max")} />
        <NumberField label="Defesa" {...bind("defense")} />
        <NumberField label="Deslocamento (m)" {...bind("movement_meters")} />
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        {(Object.keys(ATTRIBUTE_LABELS) as AttributeKey[]).map((key) => (
          <NumberField key={key} label={ATTRIBUTE_LABELS[key]} {...bind(key)} />
        ))}
      </div>

      <ImageField
        key={version}
        currentUrl={threat?.image_path ? imageUrl("threat-images", threat.image_path) : null}
        onChange={setImage}
      />
      <TextAreaField label="Descrição" {...bind("description")} />

      <ListEditor
        title="Perícias"
        itemLabel="Perícia"
        addLabel="Adicionar perícia"
        rows={draft.skills}
        onChange={(skills) => set({ skills })}
        createRow={() => ({ key: nextKey(), name: "", test: "" })}
      >
        {(row, update) => (
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Nome" value={row.name} onChange={(name) => update({ name })} />
            <TextField label="Teste (ex.: 6d20+25)" value={row.test} onChange={(test) => update({ test })} />
          </div>
        )}
      </ListEditor>

      <TextField label="Sentidos" {...bind("senses")} />
      <TextField label="Elementos secundários" {...bind("secondary_elements")} />
      <TextField label="Resistências" {...bind("resistances")} />
      <TextField label="Vulnerabilidades" {...bind("vulnerabilities")} />
      <TextField label="Imunidades" {...bind("immunities")} />
      <TextField label="Presença perturbadora (ex.: DT 45 - 10d8 mental)" {...bind("disturbing_presence")} />

      <ListEditor
        title="Ações"
        itemLabel="Ação"
        addLabel="Adicionar ação"
        rows={draft.actions}
        onChange={(actions) => set({ actions })}
        createRow={() => ({ key: nextKey(), type: ACTION_TYPES[0], name: "", test: "", damage: "", description: "" })}
      >
        {(row, update) => (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField label="Tipo" value={row.type} onChange={(type) => update({ type })}>
                {ACTION_TYPES.map((type) => (
                  <option key={type}>{type}</option>
                ))}
              </SelectField>
              <TextField label="Nome" required value={row.name} onChange={(name) => update({ name })} />
              <TextField label="Teste (opcional, ex.: 6d20+35)" value={row.test} onChange={(test) => update({ test })} />
              <TextField label="Dano (opcional, ex.: 4d8+20)" value={row.damage} onChange={(damage) => update({ damage })} />
            </div>
            <TextAreaField label="Descrição" rows={3} value={row.description} onChange={(description) => update({ description })} />
          </>
        )}
      </ListEditor>

      <ListEditor
        title="Poderes"
        itemLabel="Poder"
        addLabel="Adicionar poder"
        rows={draft.powers}
        onChange={(powers) => set({ powers })}
        createRow={() => ({ key: nextKey(), name: "", description: "" })}
      >
        {(row, update) => (
          <>
            <TextField label="Nome" required value={row.name} onChange={(name) => update({ name })} />
            <TextAreaField label="Descrição" rows={3} value={row.description} onChange={(description) => update({ description })} />
          </>
        )}
      </ListEditor>
    </AdminForm>
  );
}
