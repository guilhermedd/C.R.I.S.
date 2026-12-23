// Identifica a edição de uma ficha
export default function EditionTag({ op2 }: { op2: boolean }) {
  return (
    <span className={`rounded-sm px-1.5 py-0.5 text-xs font-semibold ${op2 ? "bg-teal-900 text-teal-200" : "bg-purple-900 text-purple-200"}`}>
      {op2 ? "Ordem 2" : "Ordem 1"}
    </span>
  );
}
