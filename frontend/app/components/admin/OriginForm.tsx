import { insertOrigin } from "~/services/resources";
import { SKILL_LABELS, SKILL_NAMES } from "~/types/character";
import type { SkillName } from "~/types/character";
import { AdminForm, requiredText, TextAreaField, TextField } from "./fields";

async function save(form: FormData) {
  const origin = await insertOrigin({
    name: requiredText(form, "name", "Nome"),
    description: requiredText(form, "description", "Descrição"),
    trained_skills: form.getAll("trained_skills") as SkillName[],
    power_name: requiredText(form, "power_name", "Nome do poder"),
    power_description: requiredText(form, "power_description", "Descrição do poder"),
  });

  return `Origem "${origin.name}" adicionada.`;
}

export default function OriginForm() {
  return (
    <AdminForm submitLabel="Adicionar origem" onSave={save}>
      <TextField label="Nome" name="name" required />
      <TextAreaField label="Descrição" name="description" required />

      <fieldset className="space-y-2">
        <legend className="text-sm font-bold">Perícias treinadas (normalmente duas)</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {SKILL_NAMES.map((skill) => (
            <label key={skill} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="trained_skills"
                value={skill}
                className="accent-purple-500"
              />
              {SKILL_LABELS[skill]}
            </label>
          ))}
        </div>
      </fieldset>

      <TextField label="Nome do poder" name="power_name" required />
      <TextAreaField label="Descrição do poder" name="power_description" required />
    </AdminForm>
  );
}
