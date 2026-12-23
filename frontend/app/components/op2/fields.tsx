import { useState } from "react";
import type { FormEvent } from "react";
import { Dices, Minus, Plus, Trash2 } from "lucide-react";
import { NumberInput } from "~/components/sheet/inputs";
import type { Op2Preset } from "~/data/op2Presets";
import { currentDie, currentSkillDie } from "~/lib/op2";
import { ATTRIBUTE_KEYS, DICE, OP2_ATTRIBUTES, op2SkillLabel, op2SkillsOf, OP2_PROFILES } from "~/types/op2";
import type { Die, Op2Aptitude, Op2Attribute, Op2Data, Op2Profile, Op2SkillName } from "~/types/op2";
import DieShape from "./DieShape";

export function DieSelect({
  label,
  value,
  onChange,
  className = "",
}: {
  label: string;
  value: Die;
  onChange: (die: Die) => void;
  className?: string;
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(Number(e.target.value) as Die)}
      className={`cursor-pointer border-b border-transparent bg-transparent text-center font-bold hover:border-white/70 focus:border-purple-500 focus:outline-none ${className}`}
    >
      {DICE.map((die) => (
        <option key={die} value={die} className="bg-zinc-900 text-white">
          d{die}
        </option>
      ))}
    </select>
  );
}

// "scene" mostra os passos que valem só até o fim da cena
export function AttributeDice({
  op2,
  onChange,
  scene = false,
}: {
  op2: Op2Data;
  onChange: (changes: Partial<Op2Data>) => void;
  scene?: boolean;
}) {
  function step(key: Op2Attribute, amount: number) {
    const attributes = { ...op2.scene.attributes, [key]: op2.scene.attributes[key] + amount };
    onChange({ scene: { ...op2.scene, attributes } });
  }

  return (
    <div className="grid grid-cols-3 gap-3">
      {ATTRIBUTE_KEYS.map((key) => {
        const { label, description } = OP2_ATTRIBUTES[key];
        const steps = op2.scene.attributes[key];
        const now = currentDie(op2, key);
        return (
          <div key={key} title={description} className="space-y-1 text-center">
            <h3 className="font-display text-xl font-bold leading-none">{label}</h3>
            <div className={`relative mx-auto aspect-square w-full max-w-28 rounded-lg focus-within:ring-2 focus-within:ring-white ${OP2_ATTRIBUTES[key].color}`}>
              <DieShape die={now} text={now} className="absolute inset-0 h-full w-full" />
              <DieSelect
                label={label}
                value={op2.attributes[key]}
                onChange={(die) => onChange({ attributes: { ...op2.attributes, [key]: die } })}
                className="absolute inset-0 h-full w-full opacity-0"
              />
            </div>
            {scene && (
              <div className="flex items-center justify-center gap-1 text-xs text-zinc-400">
                <button type="button" onClick={() => step(key, -1)} disabled={now === 4} aria-label={`Descer ${label} um passo nesta cena`} className="icon-btn p-1">
                  <Minus size={14} />
                </button>
                <span className={`min-w-14 ${steps ? "font-bold text-white" : ""}`}>
                  {steps === 0 ? "na cena" : `cena: d${now}`}
                </span>
                <button type="button" onClick={() => step(key, 1)} disabled={now >= 12} aria-label={`Subir ${label} um passo nesta cena`} className="icon-btn p-1">
                  <Plus size={14} />
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// Ícone e nome formam um botão só, que abre a rolagem
function RollName({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={`Rolar ${label}`} title={`Rolar ${label}`} className="flex w-full min-w-0 cursor-pointer items-center gap-1.5 rounded-md p-1 text-left transition hover:text-purple-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:pointer-events-none">
      <Dices size={18} aria-hidden="true" className="shrink-0" />
      <span className="truncate">{label}</span>
    </button>
  );
}

// "onRoll" só existe na ficha; na criação o nome é só texto
export function SkillDice({
  op2,
  onChange,
  onRoll,
}: {
  op2: Op2Data;
  onChange: (changes: Partial<Op2Data>) => void;
  onRoll?: (name: Op2SkillName) => void;
}) {
  function setSkill(name: Op2SkillName, changes: Partial<Op2Data["skills"][Op2SkillName]>) {
    onChange({ skills: { ...op2.skills, [name]: { ...op2.skills[name], ...changes } } });
  }

  function step(name: Op2SkillName, amount: number) {
    const skills = { ...op2.scene.skills, [name]: (op2.scene.skills[name] ?? 0) + amount };
    onChange({ scene: { ...op2.scene, skills } });
  }

  return (
    <table className="w-full text-sm">
      <thead className="text-xs text-zinc-400">
        <tr>
          <th className="py-2 text-left">Perícia</th>
          <th>Atrib.</th>
          <th>Dado</th>
          <th>Mod.</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-zinc-800">
        {op2SkillsOf(op2.era).map((name) => {
          const label = op2SkillLabel(name, op2.era);
          const { die, attribute, bonus = 0 } = op2.skills[name];
          const steps = op2.scene.skills[name] ?? 0;
          const now = currentSkillDie(op2, name);
          return (
            <tr key={name} className={die > 4 ? "font-semibold text-white" : "text-zinc-400"}>
              <td className="py-1">{onRoll ? <RollName label={label} onClick={() => onRoll(name)} /> : label}</td>
              <td>
                <span title={`${OP2_ATTRIBUTES[attribute].label}: d${currentDie(op2, attribute)}`} className={`relative mx-auto block h-8 w-8 rounded-md focus-within:ring-2 focus-within:ring-white ${OP2_ATTRIBUTES[attribute].color}`}>
                  <DieShape die={currentDie(op2, attribute)} text={currentDie(op2, attribute)} className="h-full w-full" />
                  <select
                    aria-label={`Atributo de ${label}`}
                    value={attribute}
                    onChange={(e) => setSkill(name, { attribute: e.target.value as Op2Attribute })}
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  >
                    {ATTRIBUTE_KEYS.map((key) => (
                      <option key={key} value={key} className="bg-zinc-900 text-white">
                        {OP2_ATTRIBUTES[key].label} (d{currentDie(op2, key)})
                      </option>
                    ))}
                  </select>
                </span>
              </td>
              <td>
                <span className="flex items-center justify-center">
                  {onRoll && (
                    <button type="button" onClick={() => step(name, -1)} disabled={now === 4} aria-label={`Descer ${label} um passo nesta cena`} className="icon-btn p-1">
                      <Minus size={14} />
                    </button>
                  )}
                  <SmallDie label={`Dado de ${label}`} value={die} now={now} changed={steps !== 0} onChange={(next) => setSkill(name, { die: next })} />
                  {onRoll && (
                    <button type="button" onClick={() => step(name, 1)} disabled={now >= 12} aria-label={`Subir ${label} um passo nesta cena`} className="icon-btn p-1">
                      <Plus size={14} />
                    </button>
                  )}
                </span>
              </td>
              <td className="text-center">
                <NumberInput
                  label={`Modificador de ${label}`}
                  value={bonus}
                  min={-20}
                  max={20}
                  onChange={(next) => setSkill(name, { bonus: next })}
                  className={`w-8 border-transparent font-normal ${bonus === 0 ? "text-zinc-500" : ""}`}
                />
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

// O número do dado fica no desenho; clicar abre a lista para trocar
function SmallDie({
  label,
  value,
  now = value,
  changed = false,
  onChange,
}: {
  label: string;
  value: Die;
  now?: Die; // com os passos da cena
  changed?: boolean;
  onChange: (die: Die) => void;
}) {
  const color = changed ? "text-green-400" : now > 4 ? "text-zinc-100" : "text-zinc-500";
  return (
    <span title={changed ? `Nesta cena: d${now}. Na ficha: d${value}.` : `d${now}`} className={`relative block h-8 w-8 shrink-0 rounded-md focus-within:ring-2 focus-within:ring-white ${color}`}>
      <DieShape die={now} text={now} className="h-full w-full" />
      <DieSelect label={label} value={value} onChange={onChange} className="absolute inset-0 h-full w-full opacity-0" />
    </span>
  );
}

// Aptidão é uma lista de campos de conhecimento, cada um com o próprio dado
export function Aptitudes({
  value,
  onChange,
  onRoll,
}: {
  value: Op2Aptitude[];
  onChange: (next: Op2Aptitude[]) => void;
  onRoll?: (aptitude: Op2Aptitude) => void;
}) {
  const [name, setName] = useState("");
  const repeated = value.some((item) => item.name.toLowerCase() === name.trim().toLowerCase());

  function add(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || repeated) return;
    onChange([...value, { name: name.trim(), die: 6 }]);
    setName("");
  }

  return (
    <div className="space-y-2">
      <ul className="divide-y divide-zinc-800 text-sm">
        {value.map((item) => (
          <li key={item.name} className={`flex items-center gap-2 py-1.5 ${item.die > 4 ? "font-semibold text-white" : "text-zinc-400"}`}>
            <span className="min-w-0 flex-1 truncate">
              {onRoll ? <RollName label={item.name} onClick={() => onRoll(item)} /> : item.name}
            </span>
            <SmallDie
              label={`Dado de ${item.name}`}
              value={item.die}
              onChange={(die) => onChange(value.map((other) => (other === item ? { ...item, die } : other)))}
            />
            <button type="button" onClick={() => onChange(value.filter((other) => other !== item))} aria-label={`Remover ${item.name}`} className="icon-btn p-1 text-zinc-500">
              <Trash2 size={14} />
            </button>
          </li>
        ))}
      </ul>
      <form onSubmit={add} className="flex gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="Outro campo" aria-label="Nome do novo campo de Aptidão" className="field min-w-0 flex-1 py-1 text-sm" />
        <button type="submit" disabled={!name.trim() || repeated} className="btn-outline py-1">Adicionar</button>
      </form>
    </div>
  );
}

export function ProfilePicker({
  value,
  onChange,
}: {
  value: Op2Profile | null;
  onChange: (profile: Op2Profile) => void;
}) {
  return (
    <div className="space-y-5">
      {(Object.keys(OP2_PROFILES) as Op2Profile[]).map((key) => {
        const { label, description, border, background } = OP2_PROFILES[key];
        return (
          <button
            key={key}
            type="button"
            aria-pressed={value === key}
            onClick={() => onChange(key)}
            className={`block w-full cursor-pointer rounded-xl overflow-hidden border-2 pb-4 text-left transition hover:bg-white/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${border} ${
              value === key ? "bg-white/10" : ""
            }`}
          >
            <strong className={`inline-block px-4 py-1 font-display text-2xl ${background}`}>{label}</strong>
            {value === key && <span className="ml-3 text-sm">Escolhido</span>}
            <span className="mt-3 block px-4 text-sm text-white/80">{description}</span>
          </button>
        );
      })}
    </div>
  );
}

export function PresetPicker({ presets, onChoose }: { presets: Op2Preset[]; onChoose: (preset: Op2Preset) => void }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {presets.map((preset) => {
        const { label, border, background } = OP2_PROFILES[preset.profile];
        return (
          <button
            key={preset.name}
            type="button"
            onClick={() => onChoose(preset)}
            className="flex min-h-28 cursor-pointer items-center gap-4 rounded-xl border border-zinc-700 bg-zinc-900 p-4 text-left transition hover:border-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span aria-hidden="true" className={`flex h-16 w-16 shrink-0 items-center justify-center self-start rounded-full border-2 font-display text-4xl font-bold ${border}`}>
              {preset.name.replace("Irmão ", "")[0]}
            </span>
            <span className="min-w-0 flex-1 space-y-1">
              <strong className="block font-display text-2xl leading-none">{preset.name}</strong>
              <span className="block text-sm text-zinc-400">{preset.subtitle}</span>
              <span className="flex flex-wrap items-center gap-2 text-xs">
                <span className={`rounded-sm px-1.5 py-0.5 font-bold ${background}`}>{label}</span>
                {preset.occupation}, nível {preset.level}
              </span>
              <span className="flex flex-wrap items-center gap-1.5 pt-1 text-xs tabular-nums">
                {ATTRIBUTE_KEYS.map((key) => (
                  <span key={key} title={`${OP2_ATTRIBUTES[key].label}: d${preset.attributes[key]}`}>
                    <DieShape die={preset.attributes[key]} text={preset.attributes[key]} className={`h-8 w-8 ${OP2_ATTRIBUTES[key].color}`} />
                    <span className="sr-only">{OP2_ATTRIBUTES[key].label} d{preset.attributes[key]}</span>
                  </span>
                ))}
                <span className="ml-1">{preset.health} PV, {preset.determination} PD</span>
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
