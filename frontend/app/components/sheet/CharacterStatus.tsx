import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { NEX_LEVELS } from "~/lib/rules";
import type { UpdateSheet } from "~/lib/useCharacterSheet";
import type { Character } from "~/types/character";
import { LineInput, NumberInput } from "./inputs";

const METERS_PER_SQUARE = 1.5;
const BIG_STEP = 5;

export default function CharacterStatus({
  character,
  update,
  onNex,
  onRecalculate,
}: {
  character: Character;
  update: UpdateSheet;
  onNex: (nex: number) => void;
  onRecalculate: () => void;
}) {
  function handleRecalculate() {
    const confirmed = window.confirm(
      "Recalcular vida, determinação, PD por turno, bloqueio e esquiva pelas regras? Os valores atuais serão substituídos.",
    );
    if (confirmed) onRecalculate();
  }

  const meters = character.movement_meters ?? 0;
  const squares = Math.round((meters / METERS_PER_SQUARE) * 10) / 10;
  // Mesma conta da coluna "defense", que o banco calcula sozinho
  const defense = 10 + character.agility + character.defense_equipment + character.defense_bonus;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-2">
          <span className="pt-2 text-sm font-bold text-white/60">NEX</span>
          <NexControl nex={character.nex} hasClass={character.class_id !== null} onChange={onNex} />
          <Box caption="PD / turno">
            <NumberInput label="PD por turno" value={character.pd_per_turn} min={0} onChange={(pd_per_turn) => update({ pd_per_turn })} />
          </Box>
        </div>
        <Box caption="Deslocamento">
          <NumberInput
            label="Deslocamento em metros"
            value={meters}
            min={0}
            onChange={(value) =>
              update({
                movement_meters: value,
                movement_squares: Math.round((value / METERS_PER_SQUARE) * 100) / 100,
              })
            }
          />
          m / {squares} q
        </Box>
      </div>

      {character.class_id && (
        <button
          type="button"
          onClick={handleRecalculate}
          className="block cursor-pointer text-sm text-purple-400 hover:text-purple-300"
        >
          Recalcular pelas regras
        </button>
      )}

      <Bar
        label="Vida"
        color="bg-red-700"
        current={character.health_current}
        max={character.health_max}
        onCurrent={(health_current) => update({ health_current })}
        onMax={(health_max) => update({ health_max })}
      />
      <Bar
        label="Determinação"
        color="bg-cyan-800"
        current={character.determination_current}
        max={character.determination_max}
        onCurrent={(determination_current) => update({ determination_current })}
        onMax={(determination_max) => update({ determination_max })}
      />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-2">
          <div
            role="img"
            aria-label={`Defesa: ${defense}`}
            className="relative flex h-16 w-14 items-center justify-center text-xl font-bold"
          >
            <svg aria-hidden="true" viewBox="0 0 56 64" className="absolute inset-0" fill="none" stroke="white" strokeWidth="3">
              <path d="M28 3c8 6 16 8 25 8v20c0 15-11 25-25 31C14 56 3 46 3 31V11c9 0 17-2 25-8Z" />
            </svg>
            {defense}
          </div>
          <div>
            <h3 className="font-bold uppercase text-white/60">Defesa</h3>
            <div className="flex items-start gap-1 text-xs font-bold text-white/60">
              <span className="pt-1">= 10 + AGI +</span>
              <Captioned caption="Equip.">
                <NumberInput label="Defesa de equipamento" value={character.defense_equipment} onChange={(defense_equipment) => update({ defense_equipment })} />
              </Captioned>
              <span className="pt-1">+</span>
              <Captioned caption="Outros">
                <NumberInput label="Outros bônus de defesa" value={character.defense_bonus} onChange={(defense_bonus) => update({ defense_bonus })} />
              </Captioned>
            </div>
          </div>
        </div>

        <div className="flex gap-4 text-center">
          <div>
            <h3 className="text-sm font-bold uppercase text-white/60">Bloqueio</h3>
            <NumberInput label="Bloqueio" value={character.block} onChange={(block) => update({ block })} className="w-10 text-lg font-bold" />
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase text-white/60">Esquiva</h3>
            <NumberInput label="Esquiva" value={character.dodge} onChange={(dodge) => update({ dodge })} className="w-10 text-lg font-bold" />
          </div>
        </div>
      </div>

      <LineInput label="Proteção" value={character.protections ?? ""} onChange={(protections) => update({ protections })} />
      <LineInput label="Resistências" value={character.resistances ?? ""} onChange={(resistances) => update({ resistances })} />
      <LineInput label="Proficiências" value={character.proficiencies ?? ""} onChange={(proficiencies) => update({ proficiencies })} />
    </div>
  );
}

function NexControl({
  nex,
  hasClass,
  onChange,
}: {
  nex: number;
  hasClass: boolean;
  onChange: (nex: number) => void;
}) {
  // Sem classe o personagem começa em 0; com classe, em 5
  const levels = hasClass ? NEX_LEVELS : [0, ...NEX_LEVELS];
  const previous = levels.filter((level) => level < nex).at(-1);
  const next = levels.find((level) => level > nex);

  const button = (target: number | undefined, label: string, icon: ReactNode) => (
    <button
      type="button"
      disabled={target === undefined}
      onClick={() => target !== undefined && onChange(target)}
      aria-label={label}
      className="cursor-pointer hover:text-purple-400 disabled:cursor-default disabled:opacity-30"
    >
      {icon}
    </button>
  );

  return (
    <Box>
      {button(previous, "Diminuir NEX", <ChevronLeft size={18} />)}
      <span aria-label={`NEX ${nex}%`} className="w-9 text-center tabular-nums">
        {nex}%
      </span>
      {button(next, "Aumentar NEX", <ChevronRight size={18} />)}
    </Box>
  );
}

function Box({ caption, children }: { caption?: string; children: ReactNode }) {
  return (
    <div className="text-center">
      <div className="flex h-9 items-center justify-center gap-1 border border-white/80 px-2 text-sm font-bold">
        {children}
      </div>
      {caption && <span className="text-xs font-bold uppercase text-white/60">{caption}</span>}
    </div>
  );
}

function Captioned({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <span className="flex flex-col items-center">
      {children}
      {caption}
    </span>
  );
}

// Aumentar ou diminuir o máximo não mexe no valor atual: assim, digitar um
// máximo em duas teclas ("2", "23") não derruba a vida no meio do caminho.
function Bar({
  label,
  color,
  current,
  max,
  onCurrent,
  onMax,
}: {
  label: string;
  color: string;
  current: number;
  max: number;
  onCurrent: (value: number) => void;
  onMax: (value: number) => void;
}) {
  const width = max > 0 ? Math.min(100, Math.max(0, (current / max) * 100)) : 0;
  const change = (amount: number) => onCurrent(Math.min(max, Math.max(0, current + amount)));

  const button = (amount: number, icon: ReactNode) => (
    <button
      type="button"
      onClick={() => change(amount)}
      disabled={amount < 0 ? current <= 0 : current >= max}
      aria-label={`${label} ${amount > 0 ? "+" : "−"}${Math.abs(amount)}`}
      className="cursor-pointer p-0.5 hover:text-purple-300 disabled:cursor-default disabled:opacity-40"
    >
      {icon}
    </button>
  );

  return (
    <div role="group" aria-label={label}>
      <h3 className="mb-1 text-center text-sm font-bold uppercase text-white/60">{label}</h3>
      <div className="relative flex h-10 items-center justify-between border border-white/60 px-1">
        <div className={`absolute inset-y-0 left-0 transition-all ${color}`} style={{ width: `${width}%` }} />
        <div className="relative flex">
          {button(-BIG_STEP, <ChevronsLeft size={22} />)}
          {button(-1, <ChevronLeft size={22} />)}
        </div>
        <div className="relative flex items-center">
          <NumberInput label={`${label}: atual`} value={current} min={0} onChange={onCurrent} className="w-10 border-transparent" />
          /
          <NumberInput label={`${label}: máximo`} value={max} min={0} onChange={onMax} className="w-10 border-transparent" />
        </div>
        <div className="relative flex">
          {button(1, <ChevronRight size={22} />)}
          {button(BIG_STEP, <ChevronsRight size={22} />)}
        </div>
      </div>
    </div>
  );
}
