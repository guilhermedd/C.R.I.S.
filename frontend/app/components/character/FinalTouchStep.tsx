import type { FormEvent } from "react";

export type FinalTouches = {
  name: string;
  player_name: string;
  appearance: string;
  personality: string;
  history: string;
  objective: string;
};

export const emptyFinalTouches: FinalTouches = {
  name: "",
  player_name: "",
  appearance: "",
  personality: "",
  history: "",
  objective: "",
};

export const TEXT_AREAS: {
  key: Exclude<keyof FinalTouches, "name" | "player_name">;
  label: string;
  placeholder: string;
}[] = [
  { key: "appearance", label: "Aparência", placeholder: "Nome, gênero, idade, descrição física..." },
  { key: "personality", label: "Personalidade", placeholder: "Traços marcantes, opiniões, ideais..." },
  {
    key: "history",
    label: "Histórico",
    placeholder: "Infância, relação com a família, contato com o Paranormal, eventos bons e ruins...",
  },
  {
    key: "objective",
    label: "Objetivo",
    placeholder: "Por que ele faz parte da Ordem? Por que luta contra o Outro Lado?",
  },
];

const inputStyle =
  "w-full rounded-sm border border-white/20 bg-[#1f1f1f] px-2 py-1.5 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500";

type Props = {
  value: FinalTouches;
  onChange: (next: FinalTouches) => void;
  onFinish: () => void;
  saving: boolean;
  error: string | null;
};

export default function FinalTouchStep({ value, onChange, onFinish, saving, error }: Props) {
  const set = (key: keyof FinalTouches, text: string) => onChange({ ...value, [key]: text });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onFinish();
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-4xl space-y-5 px-8 py-6 text-white">
      <p className="text-justify leading-relaxed">
        Até aqui, você definiu as características mecânicas de sua ficha — mas um
        bom personagem é mais do que apenas números. Agora, vamos trabalhar na
        descrição de seu agente, definindo aspectos como nome, gênero e idade.
        Esses aspectos não possuem efeito em regras, mas deixam o jogo mais
        envolvente e divertido.
      </p>

      <div className="flex flex-wrap items-center justify-end gap-4">
        {error && <p role="alert" className="flex-1 text-red-400">{error}</p>}
        <button
          type="submit"
          disabled={saving}
          className="cursor-pointer rounded-sm bg-purple-500 px-4 py-2 text-sm font-bold text-white transition hover:bg-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-300 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? "Salvando..." : "Finalizar"}
        </button>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block space-y-1">
          <span className="text-lg font-bold">Personagem</span>
          <input
            required
            value={value.name}
            onChange={(e) => set("name", e.target.value)}
            placeholder="Nome do personagem"
            className={inputStyle}
          />
        </label>

        <label className="block space-y-1">
          <span className="text-lg font-bold">Jogador</span>
          <input
            value={value.player_name}
            onChange={(e) => set("player_name", e.target.value)}
            placeholder="Nome do jogador"
            className={inputStyle}
          />
        </label>
      </div>

      {TEXT_AREAS.map(({ key, label, placeholder }) => (
        <label key={key} className="block space-y-1">
          <span className="text-lg font-bold">{label}</span>
          <textarea
            rows={5}
            value={value[key]}
            onChange={(e) => set(key, e.target.value)}
            placeholder={placeholder}
            className={inputStyle}
          />
        </label>
      ))}
    </form>
  );
}
