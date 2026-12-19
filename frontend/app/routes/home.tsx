import type { ReactNode } from "react";
import { Link } from "react-router";
import wheel from "~/assets/attributes-wheel.png";
import BigD20 from "~/components/home/BigD20";
import { D20Icon } from "~/components/sheet/Dice";
import { ATTRIBUTE_FIELDS } from "~/constants/attributes";
import { useAuth } from "~/services/auth";
import type { AttributeKey } from "~/types/character";

const EXAMPLE_ATTRIBUTES: Record<AttributeKey, number> = {
  agility: 2,
  strength: 3,
  intellect: 1,
  presence: 1,
  vigor: 2,
};

const EXAMPLE_ROLLS = [
  { author: "Helena", label: "Investigação", dice: [7, 18], bonus: 5 },
  { author: "Mestre", label: "Iniciativa", dice: [4, 11, 16], bonus: 10, hidden: true },
  { author: "Davi", label: "Luta", dice: [20, 3, 9], bonus: 5 },
];

const EXAMPLE_SKILLS = [
  ["Percepção", "3d20+10"],
  ["Iniciativa", "3d20+10"],
  ["Fortitude", "4d20+15"],
];

export function meta() {
  return [
    { title: "C.R.I.S." },
    { name: "description", content: "Fichas, dados e campanhas para Ordem Paranormal RPG." },
  ];
}

export default function Home() {
  const { isLoggedIn, loading } = useAuth();
  const to = (path: string) => (isLoggedIn ? path : "/login");

  return (
    <main className="overflow-x-clip bg-[#0b090d] text-white">
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-12 md:min-h-[calc(100svh-5rem)] md:grid-cols-2">
        <div className="space-y-6">
          <h1 className="text-6xl font-black leading-none tracking-tight sm:text-7xl lg:text-8xl">C.R.I.S.</h1>
          <p className="max-w-md text-xl text-white/80">
            Crie seu agente, role os dados e jogue Ordem Paranormal com o seu grupo.
          </p>
          <div className={`flex flex-wrap gap-3 ${loading ? "invisible" : ""}`}>
            <Link to={to("/characters")} className="rounded-md bg-purple-600 px-6 py-3 font-bold hover:bg-purple-500">
              {isLoggedIn ? "Meus agentes" : "Entrar ou criar conta"}
            </Link>
            {isLoggedIn && (
              <Link to="/campaigns" className="rounded-md border border-white/40 px-6 py-3 font-bold hover:border-white">
                Campanhas
              </Link>
            )}
          </div>
        </div>
        <div className="space-y-4">
          <BigD20 />
          <p className="text-center text-white/60">Clique no dado para rolar.</p>
        </div>
      </section>

      <Band
        title="A ficha faz as contas"
        text="Vida, determinação e defesa seguem a sua classe e o seu NEX. Clique em uma perícia para rolar com o bônus já somado. Tudo é salvo enquanto você joga."
        link={{ to: to("/characters/new"), label: "Criar um agente" }}
        color="bg-[#17131c]"
      >
        <div className="relative mx-auto w-full max-w-96" style={{ containerType: "inline-size" }}>
          <img src={wheel} alt="Roda de atributos de um agente" className="block w-full" />
          {ATTRIBUTE_FIELDS.map(({ key, x, y }) => (
            <span
              key={key}
              aria-hidden="true"
              className="absolute -translate-x-1/2 -translate-y-1/2 leading-none"
              style={{ left: `${x}%`, top: `${y}%`, fontSize: "9cqw" }}
            >
              {EXAMPLE_ATTRIBUTES[key]}
            </span>
          ))}
        </div>
      </Band>

      <Band
        title="A mesa inteira vê os dados"
        text="Chame os jogadores por um link. Cada lançamento aparece para todos na hora, menos os do mestre, que só ele vê."
        link={{ to: to("/campaigns"), label: "Ver campanhas" }}
        color="bg-[#3b0f63]"
        reverse
      >
        <ul aria-label="Exemplo de lançamentos" className="space-y-3">
          {EXAMPLE_ROLLS.map(({ author, label, dice, bonus, hidden }) => {
            const best = Math.max(...dice);
            return (
              <li
                key={author}
                className={`flex items-center gap-4 rounded-md px-5 py-4 ${
                  hidden ? "border border-dashed border-white/40" : "bg-[#0b090d]"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <p>
                    <strong>{author}</strong> <span className="text-white/70">{label}</span>
                  </p>
                  <p className="text-sm text-white/70">
                    {dice.length}d20: {dice.join(", ")} + {bonus}
                    {hidden && " · só o mestre vê"}
                  </p>
                </div>
                <span className="text-4xl font-black tabular-nums">{best + bonus}</span>
              </li>
            );
          })}
        </ul>
      </Band>

      <Band
        title="O mestre no controle"
        text="O escudo reúne a ficha de cada jogador, todos os lançamentos e as ameaças em jogo. Vida e determinação mudam ali mesmo, com um clique."
        link={{ to: to("/threats"), label: "Ver ameaças" }}
        color="bg-[#5c0d14]"
      >
        <div role="group" aria-label="Exemplo de ameaça" className="mx-auto w-full max-w-md space-y-5 bg-[#0b090d] p-6">
          <div>
            <h3 className="text-2xl font-black">O Vigia do Porão</h3>
            <p className="text-white/70">VD: 80, Sangue, Grande</p>
          </div>
          <div className="relative flex h-11 items-center justify-center border border-white/60 tabular-nums">
            <div className="absolute inset-y-0 left-0 w-[65%] bg-red-700" />
            <span className="relative font-bold">130 / 200</span>
          </div>
          <ul className="space-y-2">
            {EXAMPLE_SKILLS.map(([name, test]) => (
              <li key={name} className="flex items-center gap-3 border border-white/20 px-4 py-2">
                <span className="flex-1">{name}</span>
                {test}
                <D20Icon />
              </li>
            ))}
          </ul>
        </div>
      </Band>
    </main>
  );
}

// Faixa de largura total: texto de um lado, exemplo do outro
function Band({
  title,
  text,
  link,
  color,
  reverse = false,
  children,
}: {
  title: string;
  text: string;
  link: { to: string; label: string };
  color: string;
  reverse?: boolean;
  children: ReactNode;
}) {
  return (
    <section className={color}>
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 md:grid-cols-2 md:py-24">
        <div className={`min-w-0 space-y-5 ${reverse ? "md:order-last" : ""}`}>
          <h2 className="text-4xl font-black leading-tight tracking-tight text-balance lg:text-5xl">{title}</h2>
          <p className="max-w-lg text-lg text-white/80">{text}</p>
          <Link to={link.to} className="inline-block rounded-md border border-white/60 px-5 py-2.5 font-bold hover:bg-white hover:text-black">
            {link.label}
          </Link>
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}
