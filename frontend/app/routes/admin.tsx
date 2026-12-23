import { useState } from "react";
import { Navigate, useSearchParams } from "react-router";
import ClassForm from "~/components/admin/ClassForm";
import OriginForm from "~/components/admin/OriginForm";
import ThreatForm from "~/components/admin/ThreatForm";
import { useIsAdmin } from "~/services/auth";

const TABS = { class: "Nova classe", origin: "Nova origem", threat: "Nova ameaça" } as const;
type Tab = keyof typeof TABS;

export function meta() {
  return [{ title: "Admin · C.R.I.S." }];
}

export default function Admin() {
  const { isAdmin, loading } = useIsAdmin();
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState<Tab>(searchParams.get("tab") === "threat" ? "threat" : "class");

  if (loading) return <p className="p-8 text-center text-zinc-500">Carregando...</p>;
  if (!isAdmin) return <Navigate to="/" replace />;

  return (
    <main className="mx-auto max-w-4xl px-6 py-8">
      <div className="space-y-6 rounded-md bg-zinc-900 p-6 text-white">
        <h1 className="text-3xl font-bold">Administração</h1>

        <div className="flex gap-3">
          {(Object.keys(TABS) as Tab[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              aria-pressed={tab === key}
              className={`cursor-pointer rounded-sm px-4 py-2 text-sm font-bold transition ${
                tab === key ? "bg-purple-500" : "bg-white/10 hover:bg-white/20"
              }`}
            >
              {TABS[key]}
            </button>
          ))}
        </div>

        {tab === "class" && <ClassForm />}
        {tab === "origin" && <OriginForm />}
        {tab === "threat" && <ThreatForm />}
      </div>
    </main>
  );
}
