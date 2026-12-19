import { useState } from "react";
import type { FormEvent, ReactNode } from "react";

const inputStyle =
  "w-full rounded-md border border-white/20 bg-[#111] px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500";

// Com "name" o valor é lido do FormData; com "value" e "onChange" o campo é controlado.
type FieldProps = {
  label: string;
  name?: string;
  required?: boolean;
  value?: string;
  onChange?: (value: string) => void;
};

export function TextField({ label, name, required, value, onChange }: FieldProps) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-bold">{label}</span>
      <input
        name={name}
        required={required}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        className={inputStyle}
      />
    </label>
  );
}

export function TextAreaField({
  label,
  name,
  required,
  value,
  onChange,
  rows = 5,
}: FieldProps & { rows?: number }) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-bold">{label}</span>
      <textarea
        name={name}
        required={required}
        rows={rows}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        className={inputStyle}
      />
    </label>
  );
}

export function NumberField({
  label,
  name,
  value,
  onChange,
  max,
}: FieldProps & { max?: number }) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-bold">{label}</span>
      <input
        type="number"
        name={name}
        min={0}
        max={max}
        step={1}
        {...(value === undefined ? { defaultValue: 0 } : { value })}
        onChange={(e) => onChange?.(e.target.value)}
        required
        className={inputStyle}
      />
    </label>
  );
}

export function SelectField({
  label,
  name,
  value,
  onChange,
  children,
}: FieldProps & { children: ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-bold">{label}</span>
      <select
        name={name}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        className={inputStyle}
      >
        {children}
      </select>
    </label>
  );
}

// Lê um campo obrigatório e recusa valores só com espaços
export function requiredText(form: FormData, name: string, label: string) {
  const value = String(form.get(name) ?? "").trim();
  if (!value) throw new Error(`Preencha o campo "${label}".`);
  return value;
}

function errorMessage(err: unknown) {
  const code = (err as { code?: string } | null)?.code;
  if (code === "23505") return "Já existe um cadastro com esse nome.";
  if (code === "42501") return "Você não tem permissão para fazer isso.";
  return err instanceof Error ? err.message : "Não foi possível salvar.";
}

// Formulário que salva, mostra o resultado e se limpa em caso de sucesso.
// onSave devolve a mensagem de sucesso.
export function AdminForm({
  submitLabel,
  onSave,
  children,
}: {
  submitLabel: string;
  onSave: (form: FormData) => Promise<string>;
  children: ReactNode;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      setSuccess(await onSave(new FormData(form)));
      form.reset();
    } catch (err) {
      console.error("Erro ao salvar:", err);
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <fieldset disabled={saving} className="min-w-0 space-y-5">
        {children}
      </fieldset>

      {error && <p role="alert" className="text-red-400">{error}</p>}
      {success && <p role="status" className="text-green-400">{success}</p>}

      <button
        type="submit"
        disabled={saving}
        className="cursor-pointer rounded-sm bg-purple-500 px-6 py-2 text-sm font-bold text-white transition hover:bg-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-300 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {saving ? "Salvando..." : submitLabel}
      </button>
    </form>
  );
}
