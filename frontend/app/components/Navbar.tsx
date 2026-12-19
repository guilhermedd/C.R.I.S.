import { NavLink, useNavigate } from "react-router";
import { signOut, useAuth, useIsAdmin } from "~/services/auth";

export default function Navbar() {
  const { isLoggedIn, loading } = useAuth();
  const { isAdmin } = useIsAdmin();
  const navigate = useNavigate();

  const navStyle = ({ isActive }: { isActive: boolean }) =>
    `px-4 py-2 rounded-lg transition-colors duration-200 ${
      isActive
        ? "bg-zinc-800 text-white"
        : "text-zinc-400 hover:text-white hover:bg-zinc-800"
    }`;

  async function handleLogout() {
    try {
      await signOut();
      navigate("/login");
    } catch (error) {
      console.error("Erro ao sair:", error);
    }
  }

  return (
    <header className="sticky top-0 z-50 w-full
                       bg-zinc-950/95 backdrop-blur-md
                       border-b border-zinc-800">

      <nav className="max-w-7xl mx-auto px-6 py-4
                      flex flex-wrap items-center justify-between gap-4">

        <NavLink
          to="/"
          className="text-2xl font-bold tracking-widest
                     text-white"
        >
          C.R.I.S.
        </NavLink>

        {loading ? (
          <span className="text-zinc-500 text-sm">
            Carregando...
          </span>
        ) : isLoggedIn ? (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <NavLink to="/characters" className={navStyle}>
                Agentes
              </NavLink>

              <NavLink to="/campaigns" className={navStyle}>
                Campanhas
              </NavLink>

              <NavLink to="/threats" className={navStyle}>
                Ameaças
              </NavLink>

              {isAdmin && (
                <NavLink to="/admin" className={navStyle}>
                  Admin
                </NavLink>
              )}
            </div>

            <button
              onClick={handleLogout}
              className="border border-red-500/40
                         text-red-400 px-4 py-2 rounded-lg
                         hover:bg-red-500/10
                         cursor-pointer transition-colors"
            >
              Sair
            </button>
          </>
        ) : (
          <NavLink
            to="/login"
            className="bg-blue-600 hover:bg-blue-700
                       text-white px-5 py-2 rounded-lg
                       transition-colors"
          >
            Login
          </NavLink>
        )}
      </nav>
    </header>
  );
}
