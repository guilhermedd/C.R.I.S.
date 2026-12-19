import type { Attribute } from "~/types/character";
import { ATTRIBUTE_FIELDS } from "~/constants/attributes";
import wheel from "~/assets/attributes-wheel.png";

type AttributeKey = keyof Attribute;

// Regras de criação (Ordem Paranormal):
// - todo atributo começa em 1 e vai até 3
// - o jogador distribui 4 pontos
// - pode reduzir UM atributo a 0 para ganhar +1 ponto
const MAX_VALUE = 3;
const POINTS_TO_SPEND = 4;

type Props = {
  value: Attribute;
  onChange: (next: Attribute) => void;
};

export default function AttributesStep({ value, onChange }: Props) {
  // Cada ponto acima de 1 custa 1; um atributo em 0 "devolve" 1 ponto.
  const spent = ATTRIBUTE_FIELDS.reduce((sum, { key }) => sum + value[key] - 1, 0);
  const remaining = POINTS_TO_SPEND - spent;
  const hasZero = ATTRIBUTE_FIELDS.some(({ key }) => value[key] === 0);

  const canIncrease = (key: AttributeKey) =>
    value[key] < MAX_VALUE && remaining > 0;

  const canDecrease = (key: AttributeKey) => {
    const current = value[key];
    if (current > 1) return true;
    if (current === 1) return !hasZero; // só um atributo pode ir a 0
    return false;
  };

  const step = (key: AttributeKey, delta: 1 | -1) =>
    onChange({ ...value, [key]: value[key] + delta });

  return (
    <div className="mx-auto grid max-w-6xl items-center gap-12 px-8 py-12 lg:grid-cols-2">
      {/* Texto + pontos restantes */}
      <div className="space-y-8">
        <p className="text-justify text-2xl leading-relaxed text-heading">
          Quando você cria um personagem, todos os seus atributos começam em 1 e
          você recebe {POINTS_TO_SPEND} pontos para distribuir entre eles como
          quiser. Você também pode reduzir um atributo para 0 para receber 1
          ponto adicional. O valor máximo inicial que você pode ter em cada
          atributo é {MAX_VALUE}.
        </p>

        <div
          aria-live="polite"
          className={`inline-flex items-baseline gap-3 rounded-base border px-5 py-3 ${
            remaining === 0
              ? "border-green-600/40 bg-green-600/10 text-green-500"
              : "border-default-medium bg-neutral-secondary-medium text-heading"
          }`}
        >
          <span className="text-4xl font-bold tabular-nums">{remaining}</span>
          <span className="text-sm uppercase tracking-wide">
            {remaining === 1 ? "ponto restante" : "pontos restantes"}
          </span>
        </div>
      </div>

      {/* Roda de atributos com os valores sobrepostos */}
      <div
        className="relative mx-auto w-full max-w-[560px]"
        style={{ containerType: "inline-size" }}
      >
        <img
          src={wheel}
          alt="Roda de atributos: Agilidade, Força, Intelecto, Presença e Vigor"
          className="block w-full select-none"
          draggable={false}
        />

        {ATTRIBUTE_FIELDS.map(({ key, label, x, y }) => (
          <div
            key={key}
            className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-[1cqw]"
            style={{ left: `${x}%`, top: `${y}%` }}
          >
            <RoundButton
              label={`Diminuir ${label}`}
              disabled={!canDecrease(key)}
              onClick={() => step(key, -1)}
            >
              −
            </RoundButton>

            <span
              aria-label={`${label}: ${value[key]}`}
              className="w-[5cqw] text-center font-light leading-none tabular-nums text-white"
              style={{ fontSize: "9cqw" }}
            >
              {value[key]}
            </span>

            <RoundButton
              label={`Aumentar ${label}`}
              disabled={!canIncrease(key)}
              onClick={() => step(key, 1)}
            >
              +
            </RoundButton>
          </div>
        ))}
      </div>
    </div>
  );
}

function RoundButton({
  children,
  label,
  disabled,
  onClick,
}: {
  children: React.ReactNode;
  label: string;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="flex items-center justify-center rounded-full border border-white/40 leading-none text-white transition hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-brand disabled:cursor-not-allowed disabled:opacity-20 disabled:hover:bg-transparent"
      style={{ width: "4.8cqw", height: "4.8cqw", fontSize: "3.6cqw" }}
    >
      {children}
    </button>
  );
}