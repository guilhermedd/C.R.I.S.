import { useState } from "react";
import { rollTest } from "~/lib/dice";
import { playDiceSound } from "~/lib/diceSound";

// Faces visíveis do d20, com a luz vindo do alto à esquerda
const FACES = [
  { points: "200,20 44,110 200,89", fill: "#a855f7" },
  { points: "200,20 356,110 200,89", fill: "#7e22ce" },
  { points: "44,110 200,89 104,255", fill: "#9333ea" },
  { points: "356,110 200,89 296,255", fill: "#581c87" },
  { points: "44,110 44,290 104,255", fill: "#6b21a8" },
  { points: "356,110 356,290 296,255", fill: "#3b0764" },
  { points: "44,290 200,380 104,255", fill: "#4c1380" },
  { points: "356,290 200,380 296,255", fill: "#2e0650" },
  { points: "104,255 296,255 200,380", fill: "#3f0d70" },
  { points: "200,89 296,255 104,255", fill: "#7c22d6" },
];

const SIDE_NUMBERS = [
  { value: 8, x: 116, y: 152, angle: -60 },
  { value: 14, x: 284, y: 152, angle: 60 },
  { value: 2, x: 200, y: 297, angle: 180 },
];

const RUNES = Array.from({ length: 24 }, (_, i) => i * 15);

// Dado da página inicial: clicar rola de verdade, com som
export default function BigD20() {
  const [value, setValue] = useState(20);
  const [rolls, setRolls] = useState(0);

  function handleRoll() {
    setValue(rollTest("d20", 1, 0).groups[0].dice[0]);
    setRolls((current) => current + 1);
    playDiceSound();
  }

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[34rem]">
      <svg
        aria-hidden="true"
        viewBox="0 0 400 400"
        fill="none"
        className="absolute inset-0 animate-[spin_120s_linear_infinite] stroke-red-700 motion-reduce:animate-none"
      >
        <circle cx="200" cy="200" r="196" strokeWidth="2" />
        <circle cx="200" cy="200" r="170" />
        <path d="M200 30 347.2 285H52.8ZM200 370 52.8 115h294.4Z" />
        {RUNES.map((angle) => (
          <path
            key={angle}
            d={angle % 45 === 0 ? "M200 8v18M194 14l12 6" : "M200 10v14"}
            strokeWidth="2"
            transform={`rotate(${angle} 200 200)`}
          />
        ))}
      </svg>

      <button
        type="button"
        onClick={handleRoll}
        aria-label="Rolar um d20"
        className="absolute inset-[17%] cursor-pointer rounded-full transition-transform hover:scale-105 focus:outline-none focus-visible:ring-4 focus-visible:ring-white motion-reduce:transition-none"
      >
        {/* A chave nova reinicia a animação a cada rolagem */}
        <svg key={rolls} aria-hidden="true" viewBox="0 0 400 400" className={rolls > 0 ? "animate-dice-roll motion-reduce:animate-none" : ""}>
          <g stroke="#e9d5ff" strokeOpacity="0.35" strokeWidth="2" strokeLinejoin="round">
            {FACES.map((face) => (
              <polygon key={face.points} {...face} />
            ))}
          </g>
          <g fill="#fff" textAnchor="middle" dominantBaseline="central" fontWeight="800">
            {SIDE_NUMBERS.map(({ value: side, x, y, angle }) => (
              <text key={side} x={x} y={y} fontSize="34" fillOpacity="0.45" transform={`rotate(${angle} ${x} ${y})`}>
                {side === value ? side + 1 : side}
              </text>
            ))}
            <text x="200" y="204" fontSize="84">
              {value}
            </text>
          </g>
        </svg>
      </button>

      <p aria-live="polite" className="sr-only">
        {rolls > 0 && `Resultado: ${value}`}
      </p>
    </div>
  );
}
