import { Link, NavLink, useNavigate } from "react-router";
import { LogOut, Shield, Skull, Swords, Users } from "lucide-react";
import { D20Icon } from "~/components/sheet/Dice";
import { signOut, useAuth, useIsAdmin } from "~/services/auth";

const LINKS = [
  { to: "/characters", label: "Agentes", icon: Users },
  { to: "/campaigns", label: "Campanhas", icon: Swords },
  { to: "/threats", label: "Ameaças", icon: Skull },
];

export default function Navbar() {
  const { isLoggedIn, loading } = useAuth();
  const { isAdmin } = useIsAdmin();
  const navigate = useNavigate();

  const links = isAdmin ? [...LINKS, { to: "/admin", label: "Admin", icon: Shield }] : LINKS;

  async function handleLogout() {
    try {
      await signOut();
      navigate("/login");
    } catch (error) {
      console.error("Erro ao sair:", error);
    }
  }

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-zinc-800 bg-zinc-950 print:hidden">
        <nav aria-label="Principal" className="mx-auto flex h-16 max-w-[90rem] items-center gap-6 px-6">
          <Link to="/" className="flex items-center gap-2 font-display text-3xl font-bold leading-none tracking-wide">
            <D20Icon className="h-7 w-7 text-purple-400" />
            C.R.I.S.
          </Link>

          {isLoggedIn && (
            <div className="hidden h-full items-stretch gap-1 sm:flex">
              {links.map(({ to, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `flex items-center border-b-3 px-3 pt-0.5 font-medium transition ${
                      isActive ? "border-purple-500 text-white" : "border-transparent text-zinc-400 hover:text-white"
                    }`
                  }
                >
                  {label}
                </NavLink>
              ))}
            </div>
          )}

          <div className="ml-auto">
            {loading ? null : isLoggedIn ? (
              <button type="button" onClick={handleLogout} className="btn-ghost">
                <LogOut size={16} aria-hidden="true" />
                Sair
              </button>
            ) : (
              <Link to="/login" className="btn-primary">Entrar</Link>
            )}
          </div>
        </nav>
      </header>

      {/* No celular, os atalhos ficam ao alcance do polegar */}
      {isLoggedIn && (
        <nav aria-label="Atalhos" className="fixed inset-x-0 bottom-0 z-40 flex border-t border-zinc-800 bg-zinc-950 pb-[env(safe-area-inset-bottom)] sm:hidden print:hidden">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex flex-1 flex-col items-center gap-1 py-2 text-xs ${isActive ? "text-purple-300" : "text-zinc-400"}`
              }
            >
              <Icon size={20} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
      )}
    </>
  );
}
