import { useState } from "react";
import type { ReactNode } from "react";
import { Minus, Plus } from "lucide-react";
import { emptyScene, MAX_IMPULSE, MAX_INSIGHT } from "~/lib/op2";
import { rollFumble, rollInjury, rollTrauma } from "~/lib/op2Tables";
import type { Roll } from "~/lib/dice";
import type { Op2Data, Op2Scene } from "~/types/op2";
import DreadDie from "./DreadDie";

const TIERS = ["Iniciante", "Veterano", "Elite", "Lenda"];
const READY_COST = 2; // PD da Prontidão

// Recurso do perfil, medo, ferimentos e o botão que encerra a cena
export default function ScenePanel({
  op2,
  determination,
  onScene,
  onArmor,
  onSpend,
  onRoll,
  onInjuryTest,
  onTraumaTest,
}: {
  op2: Op2Data;
  determination: number;
  onScene: (changes: Partial<Op2Scene>) => void;
  onArmor: (points: number) => void;
  onSpend: (determination: number) => void;
  onRoll: (roll: Roll) => void;
  onInjuryTest: () => void;
  onTraumaTest: () => void;
}) {
  const { scene, armor } = op2;
  const [tier, setTier] = useState(0);

  return (
    <section className="panel space-y-4 text-sm">
      <header className="flex items-center justify-between gap-3">
        <h2 className="text-2xl font-bold leading-none">Nesta cena</h2>
        <button type="button" onClick={() => onScene(emptyScene())} className="btn-outline py-1">
          Encerrar cena
        </button>
      </header>

      {op2.profile === "executor" && (
        <Row label="Ímpeto" hint="Cada falha enche um espaço. Com 3, suba um atributo um passo ou aja mais uma vez.">
          <Pips label="Ímpeto" value={scene.impulse} max={MAX_IMPULSE} onChange={(impulse) => onScene({ impulse })} />
          <button type="button" disabled={scene.impulse < 3} onClick={() => onScene({ impulse: scene.impulse - 3 })} className="btn-ghost py-1">
            Gastar 3
          </button>
        </Row>
      )}
      {op2.profile === "analista" && (
        <Row label="Análise" hint="Uma ação dá 2 marcadores. Depois de rolar, cada um muda um dado em 1 ponto.">
          <Pips label="Marcadores de Análise" value={scene.insight} max={MAX_INSIGHT} onChange={(insight) => onScene({ insight })} />
          <button
            type="button"
            disabled={scene.insight >= MAX_INSIGHT}
            onClick={() => onScene({ insight: Math.min(MAX_INSIGHT, scene.insight + 2) })}
            className="btn-ghost py-1"
          >
            Analisar
          </button>
        </Row>
      )}
      {op2.profile === "vigilante" && (
        <Row label="Prontidão" hint="Uma vez por rodada, pague e clique em um dado do resultado, que não seja 1, para rolar de novo.">
          <button type="button" disabled={determination < READY_COST} onClick={() => onSpend(READY_COST)} className="btn-outline py-1">
            Gastar {READY_COST} PD
          </button>
        </Row>
      )}

      <Row label="Pavor" hint="Rola junto com os testes e tira da soma os dados menores. Se der 1, passa.">
        <DreadDie value={scene.dread} onChange={(dread) => onScene({ dread })} />
      </Row>

      <Row label="Armadura" hint="Ao sofrer dano, gaste 1 ponto para reduzir 10.">
        <button type="button" disabled={armor === 0} onClick={() => onArmor(armor - 1)} aria-label="Gastar 1 ponto de armadura" className="icon-btn p-1">
          <Minus size={16} />
        </button>
        <strong aria-label={`${armor} pontos de armadura`} className="w-5 text-center text-lg tabular-nums">{armor}</strong>
        <button type="button" disabled={armor >= 20} onClick={() => onArmor(armor + 1)} aria-label="Somar 1 ponto de armadura" className="icon-btn p-1">
          <Plus size={16} />
        </button>
      </Row>

      <details>
        <summary className="cursor-pointer font-bold">Ferimentos, trauma e falha crítica</summary>
        <div className="mt-3 space-y-3">
          <p className="text-zinc-400">
            Com 0 de vida, teste Vigor; com 0 de determinação, teste Disciplina. A dificuldade começa em 7 e
            sobe 3 a cada teste do mesmo tipo na cena. Se falhar, role na tabela.
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={onInjuryTest} className="btn-outline py-1">
              Teste de lesão (DT {7 + 3 * scene.injuryTests})
            </button>
            <button type="button" onClick={onTraumaTest} className="btn-outline py-1">
              Teste de trauma (DT {7 + 3 * scene.traumaTests})
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2">
              Patamar
              <select value={tier} onChange={(e) => setTier(Number(e.target.value))} className="field w-auto py-1">
                {TIERS.map((name, i) => <option key={name} value={i}>{name}{i > 0 && ` (+${i})`}</option>)}
              </select>
            </label>
            <button type="button" onClick={() => onRoll(rollInjury(tier))} className="btn-ghost py-1">Tabela de lesão</button>
            <button type="button" onClick={() => onRoll(rollTrauma(tier))} className="btn-ghost py-1">Tabela de trauma</button>
            <button type="button" onClick={() => onRoll(rollFumble())} className="btn-ghost py-1">Falha crítica</button>
          </div>
        </div>
      </details>
    </section>
  );
}

function Row({ label, hint, children }: { label: string; hint: string; children: ReactNode }) {
  return (
    <div>
      <div className="flex min-h-9 flex-wrap items-center gap-2">
        <h3 className="mr-auto font-display text-lg font-bold">{label}</h3>
        {children}
      </div>
      <p className="text-xs text-zinc-400">{hint}</p>
    </div>
  );
}

// Clicar no último espaço cheio esvazia ele
function Pips({ label, value, max, onChange }: { label: string; value: number; max: number; onChange: (value: number) => void }) {
  return (
    <div role="group" aria-label={`${label}: ${value} de ${max}`} className="flex gap-1.5">
      {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          type="button"
          aria-label={`${label}: ${n}`}
          aria-pressed={n <= value}
          onClick={() => onChange(n === value ? n - 1 : n)}
          className="h-6 w-6 rotate-45 scale-75 cursor-pointer border-2 border-purple-500 transition aria-pressed:bg-purple-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        />
      ))}
    </div>
  );
}
