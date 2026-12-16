import type { Route } from "./+types/home";
import { Welcome } from "../welcome/welcome";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "C.R.I.S." },
    { name: "description", content: "Welcome to C.R.I.S.!" },
  ];
}

export default function Home() {
  return <Welcome />;
}
