import { useEffect, useMemo, useState } from "react";
import type { Origin } from "~/types/character";
import { formatSkills } from "~/types/character";
import { getOrigins } from "~/services/resources";

type Props = {
  selectedOrigin: Origin | null;
  setOrigin: (origin: Origin) => void;
};

// "Ciência" == "ciencia": busca sem acento e sem maiúsculas
const normalize = (s: string) =>
  s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export default function OriginStep({ selectedOrigin, setOrigin }: Props) {
  const [origins, setOrigins] = useState<Origin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [changing, setChanging] = useState(false);
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchOrigins() {
      try {
        const data = await getOrigins();
        if (!cancelled) setOrigins(data);
      } catch (err) {
        console.error("Error fetching origins:", err);
        if (!cancelled) setError("Não foi possível carregar as origens.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void fetchOrigins();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    if (!q) return origins;
    return origins.filter((o) => normalize(o.name).includes(q));
  }, [origins, query]);

  function choose(origin: Origin) {
    setOrigin(origin);
    setChanging(false);
  }

  // ---------- Origem já escolhida ----------
  if (selectedOrigin && !changing) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 px-8 py-6 text-white">
        <div className="flex justify-end">
          <PurpleButton onClick={() => setChanging(true)}>Mudar Origem</PurpleButton>
        </div>

        <article className="rounded-md bg-[#1f1f1f] px-6 py-5">
          <h2 className="text-3xl font-bold">{selectedOrigin.name}</h2>
          <hr className="mb-4 mt-2 border-purple-500" />
          <OriginDetails origin={selectedOrigin} />
        </article>
      </div>
    );
  }

  // ---------- Lista de origens ----------
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-8 py-6 text-white">
      <div className="space-y-5 text-justify leading-relaxed">
        <p>
          O que seu personagem fazia antes de se envolver com o paranormal e
          ingressar na Ordem da Realidade? A origem representa como a vida
          pregressa influencia sua carreira de investigador. Escolha uma origem
          que se encaixe com o conceito de seu personagem ou escolha uma
          aleatoriamente.
        </p>
        <p className="font-bold">
          Ao escolher uma origem, você recebe duas perícias treinadas e um poder
          da origem.
        </p>
        <p>
          Cada origem apresentada a seguir é intencionalmente vaga, apenas uma
          ideia por onde começar. Você pode usá-la como está, para jogar
          rapidamente, ou colorir com quantos detalhes quiser, conforme o
          conceito de seu agente.
        </p>
        <p className="text-sm font-bold">
          Perícias concedidas serão adicionadas automaticamente. Perícias
          opcionais podem ser adicionadas ao agente após sua criação.
        </p>
      </div>

      {/* Busca */}
      <label className="flex items-center gap-3 rounded-md bg-[#1f1f1f] px-3 py-2.5 focus-within:ring-2 focus-within:ring-purple-500">
        <SearchIcon />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar"
          aria-label="Buscar origem"
          className="w-full bg-transparent text-lg text-white placeholder:text-white/40 focus:outline-none"
        />
      </label>

      {loading ? (
        <p className="text-white/70">Carregando origens...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : filtered.length === 0 ? (
        <p className="text-white/70">Nenhuma origem encontrada.</p>
      ) : (
        <ul className="space-y-4">
          {filtered.map((origin) => {
            const open = openId === origin.id;
            return (
              <li key={origin.id} className="rounded-md bg-[#1f1f1f]">
                <div className="flex items-center justify-between gap-4 px-6 py-5">
                  <button
                    type="button"
                    onClick={() => setOpenId(open ? null : origin.id)}
                    aria-expanded={open}
                    className="flex flex-1 items-center gap-5 text-left"
                  >
                    <Chevron open={open} />
                    <span className="text-xl font-bold">{origin.name}</span>
                  </button>

                  <PurpleButton onClick={() => choose(origin)}>Escolher</PurpleButton>
                </div>

                {open && (
                  <div className="px-6 pb-5">
                    <hr className="mb-4 border-purple-500" />
                    <OriginDetails origin={origin} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */

function OriginDetails({ origin }: { origin: Origin }) {
  return (
    <div className="space-y-4 leading-relaxed">
      <p>{origin.description}</p>
      <p>
        <span className="text-purple-500">Perícias treinadas.</span>{" "}
        {formatSkills(origin.trained_skills)}
      </p>
      <p>
        <span className="text-purple-500">{origin.power_name}.</span>{" "}
        {origin.power_description}
      </p>
    </div>
  );
}

function PurpleButton({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="shrink-0 rounded-sm bg-purple-500 px-3 py-1.5 text-sm font-bold text-white transition hover:bg-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-300"
    >
      {children}
    </button>
  );
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`h-6 w-6 shrink-0 text-purple-500 transition-transform ${
        open ? "rotate-180" : ""
      }`}
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="5 9 12 16 19 9" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-7 w-7 shrink-0 text-white"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    >
      <circle cx="10" cy="10" r="6.5" />
      <line x1="15" y1="15" x2="21" y2="21" />
    </svg>
  );
}