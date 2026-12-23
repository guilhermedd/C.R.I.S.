import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { CircleAlert } from "lucide-react";
import { D20Icon } from "~/components/sheet/Dice";
import { signIn, signUp } from "~/services/auth";

export function meta() {
  return [{ title: "Entrar · C.R.I.S." }];
}

export default function Login() {
  const [register, setRegister] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Volta para o convite depois de entrar; só aceita endereços deste site
  const next = searchParams.get("next") ?? "";
  const destination = /^\/campaigns\/join\/[a-z0-9]+$/.test(next) ? next : "/characters";

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const data = register ? await signUp(username, password) : await signIn(username, password);
      if (data.session) navigate(destination);
      else setError("Não foi possível iniciar a sessão.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível entrar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  function choose(value: boolean) {
    setRegister(value);
    setError("");
  }

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm space-y-6">
        <header className="space-y-3 text-center">
          <D20Icon className="mx-auto h-14 w-14 text-purple-400" />
          <h1 className="text-5xl font-bold leading-none">{register ? "Criar conta" : "Entrar"}</h1>
        </header>

        <form onSubmit={handleSubmit} className="panel space-y-4">
          <div role="group" aria-label="Entrar ou criar conta" className="grid grid-cols-2 gap-2">
            <button type="button" aria-pressed={!register} onClick={() => choose(false)} className="chip">Já tenho conta</button>
            <button type="button" aria-pressed={register} onClick={() => choose(true)} className="chip">Criar conta</button>
          </div>
          <label className="block space-y-1">
            <span className="text-sm font-semibold">Nome de usuário</span>
            <input className="field" autoComplete="username" required value={username} onChange={(e) => setUsername(e.target.value)} />
          </label>
          <label className="block space-y-1">
            <span className="text-sm font-semibold">Senha</span>
            <input
              className="field"
              type="password"
              autoComplete={register ? "new-password" : "current-password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          {error && (
            <p role="alert" className="flex items-center gap-3 rounded-md bg-red-500/10 p-3 text-sm text-red-300">
              <CircleAlert size={20} aria-hidden="true" className="shrink-0" />
              {error}
            </p>
          )}
          <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base">
            {loading ? "Aguarde..." : register ? "Criar conta" : "Entrar"}
          </button>
        </form>
      </div>
    </main>
  );
}
