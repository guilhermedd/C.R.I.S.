import { useState } from "react";
import type { ReactNode } from "react";
import { Skull } from "lucide-react";
import { RollButton } from "~/components/sheet/Dice";
import { ATTRIBUTE_SHORT } from "~/constants/attributes";
import { rollDiceTest, rollExpression } from "~/lib/dice";
import type { Roll } from "~/lib/dice";
import { imageUrl } from "~/services/images";
import type { AttributeKey } from "~/types/character";
import type { Threat, ThreatAction } from "~/types/threat";

const TABS = { status: "Status", combat: "Combate", description: "Descrição" } as const;
type Tab = keyof typeof TABS;

const ATTRIBUTES: AttributeKey[] = ["agility", "strength", "intellect", "presence", "vigor"];
const METERS_PER_SQUARE = 1.5;

type Props = {
  threat: Threat;
  name?: string; // em jogo, pode ser "Zumbi 2"
  vitals: ReactNode; // barras de vida e determinação
  actions?: ReactNode;
  onRoll: (roll: Roll) => void;
};

export default function ThreatCard({ threat, name = threat.name, vitals, actions, onRoll }: Props) {
  const [tab, setTab] = useState<Tab>("status");
  const image = threat.image_path && imageUrl("threat-images", threat.image_path);

  return (
    <article aria-label={name} className="flex h-[46rem] min-w-0 flex-col border border-red-700 bg-[#111] text-white">
      <header className="relative flex h-36 shrink-0 items-center gap-4 overflow-hidden bg-red-950/40">
        {image && (
          <img src={image} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-30 blur-md" />
        )}
        <div className="absolute inset-0 bg-linear-to-t from-[#111] to-transparent" />
        <div className="relative flex h-full w-36 shrink-0 items-center justify-center">
          {image ? (
            <img src={image} alt="" className="h-full w-full object-cover object-top" />
          ) : (
            <Skull size={56} className="text-red-900" />
          )}
        </div>
        <div className="relative min-w-0 flex-1 pr-3">
          <h2 className="line-clamp-2 break-words text-lg font-bold">{name}</h2>
          <p className="text-sm font-bold">VD: {threat.vd}</p>
          <p className="text-sm">{[threat.kind, threat.size].filter(Boolean).join(" - ")}</p>
          {actions && <div className="mt-2 flex gap-3 text-sm">{actions}</div>}
        </div>
      </header>

      <div className="shrink-0 space-y-3 px-4 py-3">{vitals}</div>

      <div role="tablist" aria-label={`Seções de ${name}`} className="flex shrink-0 justify-center gap-6 pb-3">
        {(Object.keys(TABS) as Tab[]).map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`cursor-pointer border-b-2 px-1 pb-0.5 text-sm uppercase ${
              tab === key ? "border-red-600" : "border-transparent text-white/60 hover:text-white"
            }`}
          >
            {TABS[key]}
          </button>
        ))}
      </div>

      <div role="tabpanel" className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        {tab === "status" && <StatusTab threat={threat} name={name} onRoll={onRoll} />}
        {tab === "combat" && <CombatTab threat={threat} name={name} onRoll={onRoll} />}
        {tab === "description" && (
          <div className="space-y-4">
            {image && <img src={image} alt={name} className="w-full" />}
            <p className="whitespace-pre-line break-words">{threat.description || "Sem descrição."}</p>
          </div>
        )}
      </div>
    </article>
  );
}

type TabProps = { threat: Threat; name: string; onRoll: (roll: Roll) => void };

function StatusTab({ threat, name, onRoll }: TabProps) {
  const squares = Math.round((threat.movement_meters / METERS_PER_SQUARE) * 10) / 10;

  return (
    <div className="space-y-6">
      <dl className="flex justify-around text-center">
        {ATTRIBUTES.map((key) => (
          <div key={key}>
            <dt className="text-white/60">{ATTRIBUTE_SHORT[key]}</dt>
            <dd className="text-2xl">{threat[key]}</dd>
          </div>
        ))}
      </dl>
      <dl className="flex justify-around text-center">
        <div>
          <dt className="text-sm uppercase text-white/60">Defesa</dt>
          <dd className="text-xl">{threat.defense}</dd>
        </div>
        <div>
          <dt className="text-sm uppercase text-white/60">Deslocamento</dt>
          <dd className="text-xl">
            {threat.movement_meters}m / {squares}q
          </dd>
        </div>
      </dl>

      {threat.skills.length > 0 && (
        <section className="space-y-1">
          <h3 className="text-center text-xl">Perícias</h3>
          {threat.skills.map((skill, i) => (
            <div key={i} className="flex items-center gap-2 border border-white/10 px-4 py-1.5 text-sm">
              <span className="min-w-0 flex-1 truncate uppercase">{skill.name}</span>
              {skill.test}
              <TestButton label={`${name}: ${skill.name}`} test={skill.test} onRoll={onRoll} />
            </div>
          ))}
        </section>
      )}

      <Info title="Sentidos" text={threat.senses} />
      <Info title="Elementos secundários" text={threat.secondary_elements} />
      <Info title="Resistências" text={threat.resistances} />
      <Info title="Vulnerabilidades" text={threat.vulnerabilities} />
      <Info title="Imunidades" text={threat.immunities} />
    </div>
  );
}

function CombatTab({ threat, name, onRoll }: TabProps) {
  const [list, setList] = useState<"actions" | "powers">("actions");

  const listButton = (key: typeof list, label: string) => (
    <button
      type="button"
      aria-pressed={list === key}
      onClick={() => setList(key)}
      className={`cursor-pointer ${list === key ? "text-purple-500" : "hover:text-purple-300"}`}
    >
      {label}
    </button>
  );

  return (
    <div className="space-y-4">
      {threat.disturbing_presence && (
        <div>
          <h3 className="text-sm uppercase text-white/60">Presença perturbadora</h3>
          <p>{threat.disturbing_presence}</p>
        </div>
      )}
      <div className="flex gap-6 px-2">
        {listButton("actions", "Ações")}
        {listButton("powers", "Poderes")}
      </div>

      {threat[list].length === 0 && (
        <p className="text-sm text-white/60">{list === "actions" ? "Nenhuma ação." : "Nenhum poder."}</p>
      )}
      <div className="space-y-2">
        {list === "actions"
          ? threat.actions.map((action, i) => (
              <Expandable key={`action-${i}`} title={`${action.type.toUpperCase()} - ${action.name}`}>
                <ActionRolls action={action} name={name} onRoll={onRoll} />
                <p className="whitespace-pre-line break-words">{action.description}</p>
              </Expandable>
            ))
          : threat.powers.map((power, i) => (
              <Expandable key={`power-${i}`} title={power.name}>
                <p className="whitespace-pre-line break-words">{power.description}</p>
              </Expandable>
            ))}
      </div>
    </div>
  );
}

function ActionRolls({
  action,
  name,
  onRoll,
}: {
  action: ThreatAction;
  name: string;
  onRoll: (roll: Roll) => void;
}) {
  if (!action.test && !action.damage) return null;

  function rollDamage() {
    const roll = rollExpression(`${name}: dano de ${action.name}`, action.damage);
    if (roll) onRoll(roll);
  }

  return (
    <div className="flex flex-wrap gap-x-6 gap-y-2">
      {action.test && (
        <span className="flex items-center gap-2">
          <TestButton label={`${name}: ${action.name}`} test={action.test} onRoll={onRoll} />
          Teste {action.test}
        </span>
      )}
      {action.damage && (
        <span className="flex items-center gap-2">
          <RollButton label={`Rolar ${name}: dano de ${action.name}`} onClick={rollDamage} />
          Dano {action.damage}
        </span>
      )}
    </div>
  );
}

function TestButton({
  label,
  test,
  onRoll,
}: {
  label: string;
  test: string;
  onRoll: (roll: Roll) => void;
}) {
  function handleClick() {
    const roll = rollDiceTest(label, test);
    if (roll) onRoll(roll);
  }

  return <RollButton label={`Rolar ${label}`} onClick={handleClick} />;
}

function Expandable({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="rounded-sm bg-[#1f1f1f] px-4 py-3">
      <summary className="cursor-pointer font-bold marker:text-purple-500">{title}</summary>
      <div className="mt-3 space-y-3 text-sm text-white/80">{children}</div>
    </details>
  );
}

function Info({ title, text }: { title: string; text: string }) {
  if (!text) return null;
  return (
    <section>
      <h3 className="text-xl">{title}</h3>
      <p className="whitespace-pre-line break-words text-sm">{text}</p>
    </section>
  );
}
