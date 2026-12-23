type Props = {
  steps: string[];
  current: number;
  setStep: (next: number) => void;
};

export default function Stepper({ steps, current, setStep }: Props) {
  return (
    <nav aria-label="Etapas da criação" className="mx-auto w-full max-w-4xl px-6 py-8">
      <ol className="grid auto-cols-fr grid-flow-col gap-2">
        {steps.map((label, i) => (
          <li key={label}>
            <button
              type="button"
              onClick={() => setStep(i)}
              aria-current={i === current ? "step" : undefined}
              className={`w-full border-t-4 pt-2 text-left font-display text-lg font-bold leading-tight transition focus:outline-none focus-visible:bg-white/10 sm:text-2xl ${
                i <= current ? "border-purple-500" : "border-zinc-700"
              } ${i === current ? "text-white" : "text-zinc-400 hover:text-white"}`}
            >
              {label}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
