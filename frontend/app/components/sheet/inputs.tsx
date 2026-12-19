import { useState } from "react";

const lineStyle =
  "border-b border-white/70 bg-transparent focus:border-purple-500 focus:outline-none";

// Guarda o que está sendo digitado e só repassa números inteiros dentro do limite
export function NumberInput({
  label,
  value,
  onChange,
  min = -999,
  max = 999,
  className = "w-9",
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  className?: string;
}) {
  const [draft, setDraft] = useState<string | null>(null);

  function handleChange(text: string) {
    if (!/^-?\d*$/.test(text)) return;
    setDraft(text);
    const number = Number(text);
    if (text !== "" && text !== "-" && number >= min && number <= max) onChange(number);
  }

  return (
    <input
      inputMode="numeric"
      aria-label={label}
      value={draft ?? String(value)}
      onFocus={(e) => e.target.select()}
      onChange={(e) => handleChange(e.target.value)}
      onBlur={() => setDraft(null)}
      className={`${lineStyle} text-center tabular-nums ${className}`}
    />
  );
}

// Com "required", apagar tudo não é salvo e o valor anterior volta ao sair do campo
export function LineInput({
  label,
  value,
  onChange,
  required,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
}) {
  const [draft, setDraft] = useState<string | null>(null);

  function handleChange(text: string) {
    setDraft(text);
    if (!required || text.trim()) onChange(text);
  }

  return (
    <label className="flex min-w-0 items-end gap-2">
      <span className="shrink-0 text-xs font-bold uppercase text-white/60">{label}</span>
      <input
        value={draft ?? value}
        onChange={(e) => handleChange(e.target.value)}
        onBlur={() => setDraft(null)}
        className={`${lineStyle} w-full min-w-0 px-0.5 text-white`}
      />
    </label>
  );
}
