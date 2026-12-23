import { useState } from "react";
import { Navigate, useNavigate } from "react-router";
import type { Attribute } from "~/types/character";
import Stepper from "~/components/character/Stepper";
import AttributesStep from "~/components/character/AttributesStep";
import OriginStep from "~/components/character/OriginStep";
import ClassStep from "~/components/character/ClassStep";
import FinalTouchStep, { emptyFinalTouches } from "~/components/character/FinalTouchStep";
import { buildCharacter } from "~/lib/newCharacter";
import { useAuth } from "~/services/auth";
import { insertCharacter } from "~/services/resources";
import type { ClassChoice, Origin } from "~/types/character";

const STEPS = ["Atributos", "Origem", "Classe", "Toques Finais"];
const POINTS_TO_SPEND = 4;

export function meta() {
  return [{ title: "Criar agente · C.R.I.S." }];
}

export default function NewCharacter() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [attrs, setAttrs] = useState<Attribute>({
    strength: 1, agility: 1, intellect: 1, vigor: 1, presence: 1,
  });
  const [origin, setOrigin] = useState<Origin | null>(null);
  const [selectedClass, setSelectedClass] = useState<ClassChoice | null>(null);
  const [touches, setTouches] = useState(emptyFinalTouches);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const spent = Object.values(attrs).reduce((sum, v) => sum + v - 1, 0);
  const attributesDone = spent === POINTS_TO_SPEND;

  function goNext() {
    const next = step + 1;
    setStep(next);
  }

  async function finish() {
    if (!attributesDone) return setError("Distribua todos os pontos na etapa Atributos.");
    if (!origin) return setError("Escolha uma origem na etapa Origem.");
    if (!selectedClass) return setError("Escolha uma classe, ou Mundano, na etapa Classe.");
    if (!touches.name.trim()) return setError("Dê um nome ao personagem.");

    setSaving(true);
    setError(null);

    try {
      await insertCharacter(buildCharacter(attrs, origin, selectedClass, touches));
      navigate("/characters");
    } catch (err) {
      console.error("Erro ao criar personagem:", err);
      setError("Não foi possível salvar o personagem. Tente novamente.");
      setSaving(false);
    }
  }

  // Sem login não dá para salvar, e as escolhas seriam perdidas no final
  if (!loading && !user) return <Navigate to="/login" replace />;

  return (
    <>
      <Stepper steps={STEPS} current={step} setStep={setStep} />

        {step === 0 && <AttributesStep value={attrs} onChange={setAttrs} />}
        {step === 1 && <OriginStep selectedOrigin={origin} setOrigin={setOrigin} />}
        {step === 2 && <ClassStep selectedClass={selectedClass} setSelectedClass={setSelectedClass} />}
        {step === 3 && (
          <FinalTouchStep
            value={touches}
            onChange={setTouches}
            onFinish={finish}
            saving={saving}
            error={error}
          />
        )}

      <div className="mx-auto flex max-w-6xl justify-end gap-3 px-8 pb-12">
        {step > 0 && (
          <button
            type="button"
            onClick={() => setStep(step - 1)}
            className="rounded-md border border-zinc-600 px-5 py-2.5 text-white hover:bg-white/10"
          >
            Voltar
          </button>
        )}
        {step < STEPS.length - 1 && (
          <button
            type="button"
            onClick={goNext}
            className="rounded-md bg-purple-600 px-5 py-2.5 font-medium text-white hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Próximo
          </button>
        )}
      </div>
    </>
  );
}