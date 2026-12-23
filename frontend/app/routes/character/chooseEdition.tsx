import type { ReactNode } from "react";
import { Link, Navigate } from "react-router";
import { ArrowRight, Download } from "lucide-react";
import wheel from "~/assets/attributes-wheel.png";
import DieShape from "~/components/op2/DieShape";
import { useAuth } from "~/services/auth";

export function meta() {
  return [{ title: "Criar agente · C.R.I.S." }];
}

export default function ChooseEdition() {
  const { user, loading } = useAuth();
  if (!loading && !user) return <Navigate to="/login" replace />;

  return (
    <main className="mx-auto w-full max-w-6xl space-y-8 px-6 py-10">
      <header className="space-y-2">
        <h1 className="text-5xl font-bold leading-none">Criar agente</h1>
        <p className="text-zinc-400">Qual edição a sua mesa joga? Cada uma tem a própria ficha.</p>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        <Edition
          to="/characters/new/ordem-1"
          title="Ordem Paranormal"
          edition="1ª edição"
          text="Cinco atributos, origens, classes e trilhas. Role vários d20 e fique com o maior."
          color="bg-[#3b0f63]"
        >
          <img src={wheel} alt="" className="h-full object-contain" />
        </Edition>
        <Edition
          to="/characters/new/ordem-2"
          title="Ordem Paranormal 2"
          edition="Playtest"
          text="Três atributos e três perfis. Some o dado do atributo e o da perícia. As regras ainda podem mudar."
          color="bg-[#0f3d3a]"
        >
          <div className="flex h-full items-center justify-center gap-3 text-teal-300">
            <DieShape die={8} text={8} className="w-1/4" />
            <DieShape die={12} text={12} className="w-1/3" />
            <DieShape die={6} text={6} className="w-1/5" />
          </div>
        </Edition>
      </div>

      <Link to="/characters/import" className="btn-ghost -ml-3">
        <Download size={16} aria-hidden="true" />
        Já tenho uma ficha no C.R.I.S. original
      </Link>
    </main>
  );
}

function Edition({
  to,
  title,
  edition,
  text,
  color,
  children,
}: {
  to: string;
  title: string;
  edition: string;
  text: string;
  color: string;
  children: ReactNode;
}) {
  return (
    <Link
      to={to}
      className={`group flex flex-col overflow-hidden rounded-2xl border border-transparent transition hover:border-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${color}`}
    >
      <div className="flex h-56 items-center justify-center p-6 sm:h-72">{children}</div>
      <div className="flex-1 space-y-2 bg-zinc-950/60 p-6">
        <p className="text-sm text-white/80">{edition}</p>
        <h2 className="flex items-center justify-between gap-3 text-4xl font-bold leading-none">
          {title}
          <ArrowRight aria-hidden="true" className="shrink-0 transition group-hover:translate-x-1" />
        </h2>
        <p className="text-white/80">{text}</p>
      </div>
    </Link>
  );
}
