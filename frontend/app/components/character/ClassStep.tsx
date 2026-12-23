import { useEffect, useState } from "react";
import type { ClassChoice, ClassWithDetails } from "~/types/character";
import { getClasses } from "~/services/resources";
import ClassDetailsView, { ClassCharacteristics, ClassRules } from "./ClassDetailsView";

type Props = {
  selectedClass: ClassChoice | null;
  setSelectedClass: (choice: ClassChoice) => void;
};

export default function ClassStep({ selectedClass, setSelectedClass }: Props) {
  const [classes, setClasses] = useState<ClassWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [changing, setChanging] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function fetchClasses() {
      try {
        const data = await getClasses();
        if (!cancelled) setClasses(data);
      } catch (err) {
        console.error("Error fetching classes:", err);
        if (!cancelled) setError("Não foi possível carregar as classes.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void fetchClasses();
    return () => {
      cancelled = true;
    };
  }, []);

  const isMundane = selectedClass === "mundano";

  function choose(choice: ClassChoice) {
    setSelectedClass(choice);
    setChanging(false);
  }

  // ---------- Classe já escolhida ----------
  if (selectedClass && !changing) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 px-8 py-6 text-white">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setChanging(true)}
            className="rounded-sm bg-purple-500 px-3 py-1.5 text-sm font-bold text-white transition hover:bg-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-300"
          >
            Mudar Classe
          </button>
        </div>

        {selectedClass === "mundano" ? (
          <article className="rounded-md bg-zinc-900 px-6 py-5">
            <h2 className="text-3xl font-bold">Mundano</h2>
            <hr className="mb-4 mt-2 border-purple-500" />
            <p>Seu personagem começa como uma pessoa comum, sem classe.</p>
          </article>
        ) : (
          <ClassDetailsView cls={selectedClass} />
        )}
      </div>
    );
  }

  // ---------- Lista de classes ----------
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-6 py-6 text-white">
      {/* Introdução */}
      <div className="mx-auto max-w-5xl space-y-4 leading-relaxed">
        <p>
          Sua classe indica o treinamento que você recebeu na Ordem para
          enfrentar os perigos do Outro Lado.
          <br />
          Em termos de jogo, é a sua característica mais importante, pois define
          o que você faz e qual é o seu papel no grupo de investigadores.
        </p>

        <p className="text-sm font-bold">
          Perícias concedidas serão adicionadas automaticamente. Perícias
          opcionais podem ser adicionadas ao agente após sua criação.
        </p>

        <p className="flex flex-wrap items-center gap-3">
          Como uma alternativa, você pode não escolher uma classe e começar como
          uma pessoa comum. Começar como
          <button
            type="button"
            onClick={() => choose("mundano")}
            aria-pressed={isMundane}
            className={`rounded-sm px-4 py-1.5 text-sm font-bold text-white transition focus:outline-none focus:ring-2 focus:ring-purple-300 ${
              isMundane ? "bg-purple-700 ring-2 ring-purple-300" : "bg-purple-500 hover:bg-purple-400"
            }`}
          >
            Mundano
          </button>
        </p>
      </div>

      {/* Classes */}
      {loading ? (
        <p className="text-center text-white/70">Carregando classes...</p>
      ) : error ? (
        <p className="text-center text-red-500">{error}</p>
      ) : (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3 lg:gap-12">
          {classes.map((cls) => (
            <ClassCard
              key={cls.id}
              cls={cls}
              selected={typeof selectedClass === "object" && selectedClass?.id === cls.id}
              onChoose={() => choose(cls)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */

function ClassCard({
  cls,
  selected,
  onChoose,
}: {
  cls: ClassWithDetails;
  selected: boolean;
  onChoose: () => void;
}) {
  // Parágrafos separados por linha em branco; o primeiro vai em negrito
  const paragraphs = cls.description.split(/\n\s*\n/).filter(Boolean);

  return (
    <article
      className={`flex flex-col rounded-md bg-zinc-900 px-4 pb-4 pt-4 ${
        selected ? "ring-2 ring-purple-500" : ""
      }`}
    >
      <h2 className="text-3xl font-bold">{cls.name}</h2>
      <hr className="-mx-2 mb-2 mt-3 border-purple-500" />

      {/* Altura fixa: rolando o card aparecem os detalhes completos da classe */}
      <div
        role="region"
        aria-label={`Detalhes de ${cls.name}`}
        tabIndex={0}
        className="h-[30rem] space-y-4 overflow-y-auto pr-4 pt-4 leading-relaxed [scrollbar-color:var(--color-zinc-600)_transparent] [scrollbar-width:thin] focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
      >
        {paragraphs.map((p, i) => (
          <p key={i} className={i === 0 ? "font-bold" : undefined}>
            {p}
          </p>
        ))}

        {cls.famous_characters && (
          <p>
            <span className="text-purple-500">
              {cls.name === "Especialista" ? "Especialistas" : cls.name + "s"} Famosos:
            </span>{" "}
            {cls.famous_characters}
          </p>
        )}

        <ClassCharacteristics cls={cls} />
        <ClassRules details={cls} />
      </div>

      <button
        type="button"
        onClick={onChoose}
        className="mx-auto mt-4 cursor-pointer rounded-sm bg-purple-500 px-10 py-2 font-bold text-white transition hover:bg-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-300"
      >
        {selected ? "Escolhida" : "Escolher"}
      </button>
    </article>
  );
}