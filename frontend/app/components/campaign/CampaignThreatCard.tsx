import Bar from "~/components/sheet/Bar";
import ThreatCard from "~/components/threat/ThreatCard";
import type { Roll } from "~/lib/dice";
import { useVitals } from "~/lib/useVitals";
import type { Vitals } from "~/lib/useVitals";
import type { CampaignThreat } from "~/types/threat";

// Ameaça em jogo no escudo do mestre
export default function CampaignThreatCard({
  entry,
  onSave,
  onRemove,
  onRoll,
}: {
  entry: CampaignThreat;
  onSave: (changes: Partial<Vitals>) => Promise<void>;
  onRemove: () => void;
  onRoll: (roll: Roll) => void;
}) {
  const { threat, name } = entry;
  const { vitals, change, failed } = useVitals(
    { health: entry.health_current, determination: entry.determination_current },
    onSave,
  );

  return (
    <ThreatCard
      threat={threat}
      name={name}
      onRoll={onRoll}
      vitals={
        <>
          <Bar label="Vida" color="bg-red-700" current={vitals.health} max={threat.health_max} onCurrent={(health) => change({ health })} />
          {threat.determination_max > 0 && (
            <Bar label="Determinação" color="bg-cyan-800" current={vitals.determination} max={threat.determination_max} onCurrent={(determination) => change({ determination })} />
          )}
          {failed && <p role="alert" className="text-sm text-red-400">Não foi possível salvar a mudança.</p>}
        </>
      }
      actions={
        <button type="button" onClick={onRemove} className="cursor-pointer text-red-400 hover:text-red-300">
          Remover
        </button>
      }
    />
  );
}
