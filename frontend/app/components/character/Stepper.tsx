type Props = {
  steps: string[];
  current: number;
  setStep: (next: number) => void;
};

export default function Stepper({ steps, current, setStep }: Props) {
  return (
    <nav aria-label="Etapas da criação" className="py-8">
      <ol className="flex items-center justify-center gap-4">
        {steps.map((label, i) => {
          const unlocked = true;
          return (
            <li key={label} className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setStep(i)}
                disabled={!unlocked}
                aria-current={i === current ? "step" : undefined}
                className={`text-xl font-bold transition ${
                  i === current ? "text-purple-500" : "text-white"
                } ${unlocked ? "cursor-pointer hover:text-purple-400" : "cursor-not-allowed opacity-50"}`}
              >
                {label}
              </button>

              {i < steps.length - 1 && (
                <span aria-hidden="true" className="hidden h-px w-24 bg-white/80 sm:block" />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}