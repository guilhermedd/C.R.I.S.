import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { getClassWithDetails } from "~/services/resources";
import { ATTRIBUTE_LABELS } from "~/types/character";
import type { AttributeKey, Class, ClassWithDetails } from "~/types/character";

const byPosition = (a: { position: number }, b: { position: number }) => a.position - b.position;
const byNex = (a: { nex: number }, b: { nex: number }) => a.nex - b.nex;

// "20 + Vigor", ou só "20" quando nenhum atributo é somado
const withAttribute = (base: number, attribute: AttributeKey | null) =>
  attribute ? `${base} + ${ATTRIBUTE_LABELS[attribute]}` : String(base);

// "4 PV (+Vig)"
const perLevel = (value: number, unit: string, attribute: AttributeKey | null) =>
  `${value} ${unit}${attribute ? ` (+${ATTRIBUTE_LABELS[attribute].slice(0, 3)})` : ""}`;

// O resumo (cls) aparece na hora; progressão, poderes e trilhas são carregados em seguida
export default function ClassDetailsView({ cls }: { cls: Class }) {
  const [details, setDetails] = useState<ClassWithDetails | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setDetails(null);
    setError(null);

    async function fetchDetails() {
      try {
        const data = await getClassWithDetails(cls.id);
        if (cancelled) return;
        if (data) setDetails(data);
        else setError("Classe não encontrada.");
      } catch (err) {
        console.error("Error fetching class details:", err);
        if (!cancelled) setError("Não foi possível carregar os detalhes da classe.");
      }
    }

    void fetchDetails();
    return () => {
      cancelled = true;
    };
  }, [cls.id]);

  return (
    <article className="space-y-8 rounded-md bg-[#1f1f1f] px-6 py-5 leading-relaxed">
      <div>
        <h2 className="text-3xl font-bold">{cls.name}</h2>
        <hr className="mb-4 mt-2 border-purple-500" />
        <p className="whitespace-pre-line">{cls.description}</p>
        {cls.famous_characters && (
          <p className="mt-4">
            <span className="text-purple-500">Personagens famosos:</span> {cls.famous_characters}
          </p>
        )}
      </div>

      <ClassCharacteristics cls={cls} />

      {error ? (
        <p role="alert" className="text-red-500">{error}</p>
      ) : !details ? (
        <p className="text-white/70">Carregando detalhes...</p>
      ) : (
        <ClassRules details={details} />
      )}
    </article>
  );
}

// As colunas seguem a largura do bloco, então serve tanto na ficha quanto no card estreito
export function ClassCharacteristics({ cls }: { cls: Class }) {
  return (
    <div className="@container">
      <Section title="Características">
        <dl className="grid gap-4 text-left @lg:grid-cols-3">
          <Stat
            label="Pontos de vida iniciais"
            value={withAttribute(cls.hp_base, cls.hp_attribute)}
            perNex={perLevel(cls.hp_per_nex, "PV", cls.hp_attribute)}
          />
          <Stat
            label="Pontos de esforço iniciais"
            value={withAttribute(cls.effort_base, cls.effort_attribute)}
            perNex={perLevel(cls.effort_per_nex, "PE", cls.effort_attribute)}
          />
          <Stat
            label="Sanidade inicial"
            value={String(cls.sanity_base)}
            perNex={perLevel(cls.sanity_per_nex, "SAN", null)}
          />
          <Stat
            label="Perícias treinadas à sua escolha"
            value={withAttribute(cls.trained_skills_base, cls.trained_skills_attribute)}
          />
          {cls.proficiencies && <Stat label="Proficiências" value={cls.proficiencies} />}
        </dl>
      </Section>
    </div>
  );
}

// Progressão, habilidades, poderes e trilhas
export function ClassRules({ details }: { details: ClassWithDetails }) {
  return (
    <>
      {details.progression.length > 0 && (
        <Section title="Progressão">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/30">
                <th className="w-20 py-2">NEX</th>
                <th className="py-2">Habilidades</th>
              </tr>
            </thead>
            <tbody>
              {[...details.progression].sort(byNex).map((level) => (
                <tr key={level.id} className="border-b border-white/10">
                  <td className="py-1.5 font-bold">{level.nex}%</td>
                  <td className="py-1.5">{level.gains}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>
      )}

      {details.abilities.length > 0 && (
        <Section title="Habilidades">
          {[...details.abilities].sort(byPosition).map((ability) => (
            <p key={ability.id} className="whitespace-pre-line">
              <span className="text-purple-500">{ability.name}.</span> {ability.description}
            </p>
          ))}
        </Section>
      )}

      {details.powers.length > 0 && (
        <Section title="Poderes">
          {[...details.powers].sort(byPosition).map((power) => (
            <Expandable key={power.id} title={power.name}>
              <p className="whitespace-pre-line">{power.description}</p>
              {power.prerequisite && (
                <p>
                  <span className="text-purple-500">Pré-requisito:</span> {power.prerequisite}
                </p>
              )}
            </Expandable>
          ))}
        </Section>
      )}

      {details.paths.length > 0 && (
        <Section title="Trilhas">
          {[...details.paths].sort(byPosition).map((path) => (
            <div key={path.id} className="space-y-3 pb-4">
              <h4 className="text-lg font-bold">{path.name}</h4>
              <p className="whitespace-pre-line">{path.description}</p>
              {path.requirement && (
                <p>
                  <span className="text-purple-500">Requisito:</span> {path.requirement}
                </p>
              )}
              {[...path.abilities].sort(byNex).map((ability) => (
                <Expandable key={ability.id} title={`NEX ${ability.nex}% - ${ability.name}`}>
                  <p className="whitespace-pre-line">{ability.description}</p>
                </Expandable>
              ))}
            </div>
          ))}
        </Section>
      )}
    </>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h3 className="text-xl font-bold text-purple-500">{title}</h3>
      {children}
    </section>
  );
}

function Stat({ label, value, perNex }: { label: string; value: string; perNex?: string }) {
  return (
    <div>
      <dt className="text-sm text-white/60">{label}</dt>
      <dd className="font-bold">{value}</dd>
      {perNex && <dd className="text-sm">{perNex} por nível de exposição</dd>}
    </div>
  );
}

function Expandable({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="rounded-md bg-white/5 px-4 py-3">
      <summary className="cursor-pointer font-bold">{title}</summary>
      <div className="mt-2 space-y-2">{children}</div>
    </details>
  );
}
