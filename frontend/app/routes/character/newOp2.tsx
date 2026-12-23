import { useState } from "react";
import { Navigate, useNavigate } from "react-router";
import FinalTouchStep, { emptyFinalTouches } from "~/components/character/FinalTouchStep";
import Stepper from "~/components/character/Stepper";
import { Aptitudes, AttributeDice, PresetPicker, ProfilePicker, SkillDice } from "~/components/op2/fields";
import { LineInput, NumberInput } from "~/components/sheet/inputs";
import { emptyKit, OP2_PRESETS, presetKit, presetOp2 } from "~/data/op2Presets";
import type { Op2Preset } from "~/data/op2Presets";
import { buildOp2Character, emptyOp2 } from "~/lib/op2";
import { NEX_LEVELS } from "~/lib/rules";
import { useAuth } from "~/services/auth";
import { insertCharacter, insertChildren, deleteCharacter } from "~/services/resources";
import { OP2_APTITUDES, OP2_ERAS } from "~/types/op2";
import type { Op2Data, Op2Era, Op2Profile } from "~/types/op2";

const STEPS = ["Perfil", "Atributos", "Perícias", "Toques Finais"];

export function meta() {
  return [{ title: "Criar agente de Ordem 2 · C.R.I.S." }];
}

export default function NewOp2Character() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [op2, setOp2] = useState(emptyOp2);
  const [vitals, setVitals] = useState({ health: 0, determination: 0 });
  const [nex, setNex] = useState(0);
  const [kit, setKit] = useState(emptyKit); // ataques, habilidades e itens do personagem pronto
  const [touches, setTouches] = useState(emptyFinalTouches);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const change = (changes: Partial<Op2Data>) => setOp2((current) => ({ ...current, ...changes }));

  function chooseProfile(profile: Op2Profile) {
    // Trocar um personagem pronto por uma ficha vazia limpa o que veio com ele
    if (kit.abilities.length > 0) {
      setOp2({ ...emptyOp2(), profile });
      setKit(emptyKit());
      setVitals({ health: 0, determination: 0 });
      setTouches(emptyFinalTouches);
    } else change({ profile });
    setStep(1);
  }

  function chooseEra(era: Op2Era) {
    change({ era, aptitudes: OP2_APTITUDES[era].map((name) => ({ name, die: 4 })) });
  }

  // Começa do zero, para não misturar com uma escolha anterior
  function choosePreset(preset: Op2Preset) {
    setOp2(presetOp2(preset));
    setKit(presetKit(preset));
    setVitals({ health: preset.health, determination: preset.determination });
    setTouches({ ...emptyFinalTouches, name: preset.name });
    setStep(3);
  }

  // Salva a ficha inteira ou nada
  async function save() {
    const { id } = await insertCharacter(buildOp2Character(op2, vitals, nex, touches));
    try {
      await insertChildren("character_attacks", id, kit.attacks);
      await insertChildren("character_abilities", id, kit.abilities);
      await insertChildren("character_items", id, kit.items);
    } catch (err) {
      await deleteCharacter(id).catch((e) => console.error("Erro ao desfazer a criação:", e));
      throw err;
    }
    return id;
  }

  async function finish() {
    if (!op2.profile) return setError("Escolha um perfil na etapa Perfil.");
    if (vitals.health < 1) return setError("Preencha os Pontos de Vida na etapa Atributos.");
    if (!touches.name.trim()) return setError("Dê um nome ao personagem.");

    setSaving(true);
    setError(null);
    try {
      navigate(`/characters/${await save()}`);
    } catch (err) {
      console.error("Erro ao criar personagem:", err);
      // PGRST204: a coluna op2 ainda não existe no banco
      const missing = (err as { code?: string } | null)?.code === "PGRST204";
      setError(
        missing
          ? "O banco ainda não aceita fichas de Ordem 2. Execute supabase/ordem2.sql no Supabase."
          : "Não foi possível salvar o personagem. Tente novamente.",
      );
      setSaving(false);
    }
  }

  if (!loading && !user) return <Navigate to="/login" replace />;

  return (
    <main data-edition="2" data-profile={op2.profile ?? undefined} className="text-white">
      <Stepper steps={STEPS} current={step} setStep={setStep} />

      <div className={`mx-auto space-y-6 px-8 pb-6 ${step === 0 ? "max-w-6xl" : "max-w-4xl"}`}>
        <p className="rounded-md border border-amber-400/50 p-3 text-sm text-amber-200">
          Ordem 2 está em playtest. Em uma ficha vazia, preencha os dados, a vida e a determinação
          com os valores do material que a sua mesa usa.
        </p>

        {step === 0 && (
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
            <section className="space-y-5">
              <h2 className="text-center text-lg">
                Selecione um perfil e comece com uma <strong>ficha vazia</strong>
              </h2>
              <ProfilePicker value={op2.profile} onChange={chooseProfile} />
            </section>
            <section className="space-y-5">
              <h2 className="text-center text-lg">
                ...ou comece com um <strong>personagem pronto</strong>
              </h2>
              <PresetPicker presets={OP2_PRESETS} onChoose={choosePreset} />
              <p className="text-sm text-white/60">
                De Contos da Vigília, com atributos, perícias, habilidades, equipamentos e laços.
              </p>
            </section>
          </div>
        )}

        {step === 1 && (
          <>
            <div role="group" aria-label="Ambientação" className="flex flex-wrap items-center gap-2">
              <span className="mr-2 font-bold">Ambientação</span>
              {(Object.keys(OP2_ERAS) as Op2Era[]).map((era) => (
                <button key={era} type="button" aria-pressed={op2.era === era} onClick={() => chooseEra(era)} className="chip">
                  {OP2_ERAS[era].label}
                </button>
              ))}
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <LineInput label={OP2_ERAS[op2.era].occupation} value={op2.occupation} onChange={(occupation) => change({ occupation })} />
              <LineInput label="Idade" value={op2.age} onChange={(age) => change({ age })} />
            </div>
            <p className="text-sm text-white/60">A ocupação é a vida do personagem antes do paranormal.</p>
            <AttributeDice op2={op2} onChange={change} />
            <div className="flex flex-wrap items-end gap-8 font-bold">
              <label className="flex items-end gap-2">
                Pontos de Vida
                <NumberInput label="Pontos de Vida" value={vitals.health} min={0} onChange={(health) => setVitals({ ...vitals, health })} />
              </label>
              <label className="flex items-end gap-2">
                Pontos de Determinação
                <NumberInput label="Pontos de Determinação" value={vitals.determination} min={0} onChange={(determination) => setVitals({ ...vitals, determination })} />
              </label>
              <label className="flex items-end gap-2">
                Nível
                <NumberInput label="Nível" value={op2.level} min={0} max={99} onChange={(level) => change({ level })} />
              </label>
              <label className="flex items-end gap-2">
                NEX
                <select value={nex} onChange={(e) => setNex(Number(e.target.value))} className="cursor-pointer border-b border-white/70 bg-zinc-900 px-1">
                  {[0, ...NEX_LEVELS].map((level) => <option key={level} value={level}>{level}%</option>)}
                </select>
              </label>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <p className="text-sm text-white/70">
              Cada teste soma o dado da perícia e o do atributo. O mestre pode pedir outro atributo
              conforme a situação.
            </p>
            <SkillDice op2={op2} onChange={change} />
            <h2 className="text-2xl font-bold">Aptidões</h2>
            <Aptitudes value={op2.aptitudes} onChange={(aptitudes) => change({ aptitudes })} />
          </>
        )}
      </div>

      {step === 3 && (
        <FinalTouchStep value={touches} onChange={setTouches} onFinish={() => void finish()} saving={saving} error={error} />
      )}

      <div className="mx-auto flex max-w-4xl justify-end gap-3 px-8 pb-12">
        {step > 0 && (
          <button type="button" onClick={() => setStep(step - 1)} className="cursor-pointer rounded-md border border-white/40 px-5 py-2.5 hover:bg-white/10">
            Voltar
          </button>
        )}
        {step < STEPS.length - 1 && (
          <button type="button" onClick={() => setStep(step + 1)} className="cursor-pointer rounded-md bg-purple-600 px-5 py-2.5 font-medium hover:bg-purple-500">
            Próximo
          </button>
        )}
      </div>
    </main>
  );
}
