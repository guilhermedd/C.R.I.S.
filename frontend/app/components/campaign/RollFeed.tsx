import { OutcomeDetails } from "~/components/sheet/Dice";
import { isDiscarded, notation, rollTotal } from "~/lib/dice";
import type { CampaignRoll } from "~/types/campaign";

type Props = { rolls: CampaignRoll[]; live: boolean; error: string | null };

const time = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

// Lançamentos dos participantes, do mais recente ao mais antigo
export default function RollFeed({ rolls, live, error }: Props) {
  return (
    <div className="space-y-3">
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
      {!live && <p className="text-sm text-zinc-500">Conectando aos lançamentos ao vivo...</p>}
      {live && !error && rolls.length === 0 && (
        <p className="text-sm text-zinc-500">Ninguém rolou dados ainda.</p>
      )}
      <ol aria-live="polite" className="max-h-[32rem] space-y-2 overflow-y-auto">
        {rolls.map((entry) => (
          <RollEntry key={entry.id} entry={entry} />
        ))}
      </ol>
    </div>
  );
}

function RollEntry({ entry: { roll, author_name, is_master, created_at } }: { entry: CampaignRoll }) {
  return (
    <li className="flex items-center gap-4 rounded-md border border-zinc-800 bg-zinc-900 px-4 py-3">
      <div className="min-w-0 flex-1 space-y-1">
        <p className="truncate text-sm">
          <strong>{author_name}</strong>
          {is_master && (
            <span className="ml-2 rounded-sm bg-purple-500/20 px-1.5 py-0.5 text-xs text-purple-300">
              Mestre · só você vê
            </span>
          )}
          <span className="ml-2 text-zinc-400">{roll.label}</span>
        </p>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm tabular-nums text-zinc-400">
          {roll.groups.map((group, g) => (
              <span key={g} className="break-words">
                {notation(group)}:{" "}
                {group.dice.map((die, i) => (
                  <span key={i}>
                    {i > 0 && ", "}
                    <span className={isDiscarded(roll, g, i) ? "opacity-60" : "font-bold text-white"}>
                      {die}
                    </span>
                  </span>
                ))}
              </span>
          ))}
          {roll.bonus !== 0 && <span>{roll.bonus > 0 ? `+ ${roll.bonus}` : `− ${-roll.bonus}`}</span>}
        </p>
        <OutcomeDetails roll={roll} />
        <p className="text-xs text-zinc-500">
          <time dateTime={created_at}>{time.format(new Date(created_at))}</time>
          {roll.rerolls.length > 0 &&
            ` · Mudou: ${roll.rerolls.map(({ from, to }) => `${from} → ${to}`).join(", ")}`}
        </p>
      </div>
      <strong aria-label={`Resultado ${rollTotal(roll)}`} className="text-2xl tabular-nums">
        {rollTotal(roll)}
      </strong>
    </li>
  );
}
