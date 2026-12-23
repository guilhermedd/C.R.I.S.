import type { Die } from "~/types/op2";

type Face = [points: string, light: number]; // quanto maior, mais clara a face
type Shape = { outline: string; faces: Face[]; label: [x: number, y: number, size: number] };

// Pontos de um polígono regular, com um vértice para cima
const ring = (sides: number, radius: number, cy = 50, turn = 0) =>
  Array.from({ length: sides }, (_, i) => {
    const angle = ((turn + (360 / sides) * i - 90) * Math.PI) / 180;
    return `${(50 + radius * Math.cos(angle)).toFixed(1)},${(cy + radius * Math.sin(angle)).toFixed(1)}`;
  });

const decagon = ring(10, 47);
const pentagon = ring(5, 29);
const hexagon = ring(6, 47);
const [top, right, left] = ring(3, 29, 52);

// Cada dado é desenhado de frente, com a face do número em destaque
const SHAPES: Record<Die, Shape> = {
  4: {
    outline: "46,8 95,68 66,92 5,80",
    faces: [["46,8 66,92 5,80", 0.3], ["46,8 95,68 66,92", 0.12]],
    label: [41, 68, 34],
  },
  6: {
    outline: "6,26 26,6 94,6 94,74 74,94 6,94",
    faces: [["6,26 74,26 74,94 6,94", 0.3], ["6,26 26,6 94,6 74,26", 0.45], ["74,26 94,6 94,74 74,94", 0.12]],
    label: [40, 61, 46],
  },
  8: {
    outline: "50,3 92,28 92,72 50,97 8,72 8,28",
    faces: [["50,3 92,72 8,72", 0.3], ["50,3 92,28 92,72", 0.12], ["50,3 8,28 8,72", 0.45], ["8,72 92,72 50,97", 0.06]],
    label: [50, 53, 40],
  },
  10: {
    outline: "50,3 96,42 96,60 50,97 4,60 4,42",
    faces: [
      ["50,3 77,58 50,71 23,58", 0.3],
      ["50,3 96,42 96,60 77,58", 0.12],
      ["50,3 4,42 4,60 23,58", 0.45],
      ["77,58 96,60 50,97 50,71", 0.06],
      ["23,58 4,60 50,97 50,71", 0.18],
    ],
    label: [50, 48, 32],
  },
  12: {
    outline: decagon.join(" "),
    faces: [
      [pentagon.join(" "), 0.3],
      ...pentagon.map((point, i): Face => {
        const next = (i + 1) % 5;
        const rim = [decagon[i * 2], decagon[i * 2 + 1], decagon[next * 2]];
        return [[point, ...rim, pentagon[next]].join(" "), [0.18, 0.08, 0.05, 0.14, 0.45][i]];
      }),
    ],
    label: [50, 51, 32],
  },
  20: {
    outline: hexagon.join(" "),
    faces: [
      [`${top} ${right} ${left}`, 0.3],
      [`${hexagon[0]} ${hexagon[1]} ${top}`, 0.18],
      [`${hexagon[1]} ${right} ${top}`, 0.12],
      [`${hexagon[1]} ${hexagon[2]} ${right}`, 0.06],
      [`${hexagon[2]} ${hexagon[3]} ${right}`, 0.04],
      [`${right} ${hexagon[3]} ${left}`, 0.1],
      [`${hexagon[3]} ${hexagon[4]} ${left}`, 0.14],
      [`${hexagon[4]} ${hexagon[5]} ${left}`, 0.3],
      [`${hexagon[5]} ${top} ${left}`, 0.4],
      [`${hexagon[5]} ${hexagon[0]} ${top}`, 0.45],
    ],
    label: [50, 54, 25],
  },
};

// Desenho do dado. "text" aparece na face da frente: o tipo do dado ou o valor que saiu.
export default function DieShape({ die, text, className = "" }: { die: Die; text?: string | number; className?: string }) {
  const { outline, faces, label } = SHAPES[die];
  const [x, y, size] = label;
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" className={className} stroke="currentColor" strokeLinejoin="round">
      <polygon points={outline} className="fill-zinc-950" stroke="none" />
      {faces.map(([points, light]) => (
        <polygon key={points} points={points} fill="currentColor" fillOpacity={light} strokeWidth="3" />
      ))}
      <polygon points={outline} fill="none" strokeWidth="6" />
      {text !== undefined && (
        <text x={x} y={y} fontSize={size} textAnchor="middle" dominantBaseline="central" stroke="none" className="fill-white font-display font-bold">
          {text}
        </text>
      )}
    </svg>
  );
}
