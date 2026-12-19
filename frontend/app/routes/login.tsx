import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { signIn, signUp } from "../services/auth";
import { CircleAlert } from "lucide-react";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Volta para o convite depois de entrar; só aceita endereços deste site
  const next = searchParams.get("next") ?? "";
  const destination = /^\/campaigns\/join\/[a-z0-9]+$/.test(next) ? next : "/characters";

  async function handleAuth(register: boolean) {
    setLoading(true);
    setError("");

    try {
      const data = register
        ? await signUp(username, password)
        : await signIn(username, password);

      if (data.session) {
        navigate(destination);
      } else {
        setError("Não foi possível iniciar a sessão.");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Erro na autenticação"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex justify-center items-center min-h-screen">
        <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 text-center">
                <h1 className="text-3xl font-bold">Login</h1>
            </div>

            <input className="col-span-2 border rounded-lg p-3"
                placeholder="Nome de usuário"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
            />

            <input className="col-span-2 border rounded-lg p-3"
                type="password"
                placeholder="Senha"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
            />

            <div className="col-span-2 flex gap-3">
                <button
                    className="flex-1 bg-blue-600 text-white p-3
                            rounded-lg hover:bg-blue-800
                            cursor-pointer transition duration-300"
                    onClick={() => handleAuth(false)}
                >
                    Entrar
                </button>

                <button
                    className="flex-1 bg-blue-600 text-white p-3
                            rounded-lg hover:bg-blue-800
                            cursor-pointer transition duration-300"
                    onClick={() => handleAuth(true)}
                >
                    Criar conta
                </button>
            </div>

            {error && (
                <div
                    role="alert"
                    className="col-span-2 flex items-center gap-3
                            bg-red-500/10 border border-red-500/40
                            text-red-400 rounded-lg p-3 text-sm"
                >
                    <CircleAlert size={20} className="shrink-0" />
                    <span>{error}</span>
                </div>
            )}
        </div>
    </main>
  );
}
