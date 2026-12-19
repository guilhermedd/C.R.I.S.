import { useState } from "react";
import { insertClass } from "~/services/resources";
import { ATTRIBUTE_LABELS } from "~/types/character";
import type { AttributeKey } from "~/types/character";
import {
  AdminForm,
  NumberField,
  requiredText,
  SelectField,
  TextAreaField,
  TextField,
} from "./fields";
import {
  AbilitiesEditor,
  emptyDetails,
  parseDetails,
  PathsEditor,
  PowersEditor,
  ProgressionEditor,
} from "./ClassDetails";
import type { ClassDetails } from "./ClassDetails";

async function save(form: FormData, details: ClassDetails) {
  const number = (name: string) => Number(form.get(name));
  const optional = (name: string) => String(form.get(name) ?? "").trim() || null;
  const attribute = (name: string) => optional(name) as AttributeKey | null;

  const created = await insertClass({
    name: requiredText(form, "name", "Nome"),
    description: requiredText(form, "description", "Descrição"),
    famous_characters: optional("famous_characters"),
    hp_base: number("hp_base"),
    hp_attribute: attribute("hp_attribute"),
    hp_per_nex: number("hp_per_nex"),
    effort_base: number("effort_base"),
    effort_attribute: attribute("effort_attribute"),
    effort_per_nex: number("effort_per_nex"),
    sanity_base: number("sanity_base"),
    sanity_per_nex: number("sanity_per_nex"),
    trained_skills_base: number("trained_skills_base"),
    trained_skills_attribute: attribute("trained_skills_attribute"),
    proficiencies: optional("proficiencies"),
    ...parseDetails(details),
  });

  return `Classe "${created.name}" adicionada.`;
}

function AttributeSelect({ name }: { name: string }) {
  return (
    <SelectField label="Atributo somado" name={name}>
      <option value="">Nenhum</option>
      {Object.entries(ATTRIBUTE_LABELS).map(([key, label]) => (
        <option key={key} value={key}>
          {label}
        </option>
      ))}
    </SelectField>
  );
}

export default function ClassForm() {
  const [details, setDetails] = useState<ClassDetails>(emptyDetails);

  async function handleSave(form: FormData) {
    const message = await save(form, details);
    setDetails(emptyDetails);
    return message;
  }

  return (
    <AdminForm submitLabel="Adicionar classe" onSave={handleSave}>
      <TextField label="Nome" name="name" required />
      <TextAreaField
        label="Descrição (separe os parágrafos com uma linha em branco)"
        name="description"
        required
      />
      <TextAreaField label="Personagens famosos" name="famous_characters" />

      <div className="grid gap-4 sm:grid-cols-3">
        <NumberField label="Pontos de vida iniciais" name="hp_base" />
        <AttributeSelect name="hp_attribute" />
        <NumberField label="Pontos de vida por NEX" name="hp_per_nex" />

        <NumberField label="Pontos de esforço iniciais" name="effort_base" />
        <AttributeSelect name="effort_attribute" />
        <NumberField label="Pontos de esforço por NEX" name="effort_per_nex" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <NumberField label="Sanidade inicial" name="sanity_base" />
        <NumberField label="Sanidade por NEX" name="sanity_per_nex" />

        <NumberField label="Quantidade de perícias treinadas" name="trained_skills_base" />
        <AttributeSelect name="trained_skills_attribute" />
      </div>

      <TextAreaField label="Proficiências" name="proficiencies" />

      <ProgressionEditor
        rows={details.progression}
        onChange={(progression) => setDetails((d) => ({ ...d, progression }))}
      />
      <AbilitiesEditor
        rows={details.abilities}
        onChange={(abilities) => setDetails((d) => ({ ...d, abilities }))}
      />
      <PowersEditor
        rows={details.powers}
        onChange={(powers) => setDetails((d) => ({ ...d, powers }))}
      />
      <PathsEditor
        rows={details.paths}
        onChange={(paths) => setDetails((d) => ({ ...d, paths }))}
      />
    </AdminForm>
  );
}
