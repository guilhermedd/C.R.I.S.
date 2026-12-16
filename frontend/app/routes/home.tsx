import { NavLink } from "react-router";
import { signOut, useAuth } from "../services/auth"
import Navbar from "~/components/Navbar";

export default function Welcome() {
  const { isLoggedIn, loading } = useAuth();

  return (
    <main className="flex items-center justify-center pt-16 pb-4">
      <div className="flex-1 flex flex-col items-center gap-16 min-h-0">
        <header className="flex flex-col items-center gap-9">
          <h1>C.R.I.S.</h1>
        </header>
      </div>
    </main>
  );
}