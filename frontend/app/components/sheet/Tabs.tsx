import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent as ReactPointerEvent } from "react";
import { GripVertical } from "lucide-react";

const DRAG_START = 6; // px até um clique virar arrasto

const storageKey = (id: string) => `cris-tabs-${id}`;

// Ordem escolhida pelo usuário, guardada no navegador. Abas novas vão para o fim.
export function savedTabs<T extends string>(id: string, tabs: Record<T, string>): T[] {
  const all = Object.keys(tabs) as T[];
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey(id)) ?? "[]");
    const known = Array.isArray(saved) ? all.filter((key) => saved.includes(key)) : [];
    known.sort((a, b) => (saved as T[]).indexOf(a) - (saved as T[]).indexOf(b));
    return [...known, ...all.filter((key) => !known.includes(key))];
  } catch {
    return all;
  }
}

// Abas de uma ficha. O conteúdo fica em um elemento com id "sheet-panel".
// Para mudar a ordem: arraste com o mouse, puxe a alça da aba aberta no celular
// ou use Shift + setas no teclado.
export default function Tabs<T extends string>({
  id,
  tabs,
  value,
  onChange,
}: {
  id: string; // cada tipo de ficha guarda a própria ordem
  tabs: Record<T, string>;
  value: T;
  onChange: (tab: T) => void;
}) {
  const list = useRef<HTMLDivElement>(null);
  const [order, setOrder] = useState(() => savedTabs(id, tabs));
  const [dragging, setDragging] = useState<T | null>(null);
  const current = useRef(order);
  const moved = useRef(false); // o clique que termina um arrasto não abre a aba
  const stop = useRef<(() => void) | null>(null);

  useEffect(() => () => stop.current?.(), []);

  const element = (key: T) => list.current?.querySelector<HTMLElement>(`#tab-${key}`);

  function move(key: T, to: number) {
    const next = current.current.filter((item) => item !== key);
    next.splice(to, 0, key);
    current.current = next;
    setOrder(next);
    try {
      localStorage.setItem(storageKey(id), JSON.stringify(next));
    } catch {
      // sem espaço ou bloqueado: a ordem vale só até recarregar
    }
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLButtonElement>, key: T) {
    if (event.button !== 0) return;
    // No toque, arrastar fora da alça continua rolando a barra
    if (event.pointerType !== "mouse" && !(event.target as Element).closest("[data-grip]")) return;

    const { pointerId, clientX: start } = event;
    let active = false;
    stop.current?.();

    function handleMove(e: PointerEvent) {
      if (e.pointerId !== pointerId) return;
      if (!active && Math.abs(e.clientX - start) < DRAG_START) return;
      active = true;
      moved.current = true;
      setDragging(key);

      const middle = (item: T | undefined) => {
        const box = item && element(item)?.getBoundingClientRect();
        return box ? box.left + box.width / 2 : null;
      };
      const index = current.current.indexOf(key);
      const before = middle(current.current[index - 1]);
      const after = middle(current.current[index + 1]);
      if (before !== null && e.clientX < before) move(key, index - 1);
      else if (after !== null && e.clientX > after) move(key, index + 1);
    }

    function finish() {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
      stop.current = null;
      setDragging(null);
      setTimeout(() => (moved.current = false));
    }

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
    stop.current = finish;
  }

  function handleKeyDown(event: KeyboardEvent, key: T) {
    const step = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    const to = order.indexOf(key) + step;
    if (step === 0 || to < 0 || to >= order.length) return;
    event.preventDefault();
    const target = event.shiftKey ? key : order[to];
    if (event.shiftKey) move(key, to);
    else onChange(target);
    requestAnimationFrame(() => element(target)?.focus());
  }

  return (
    <div ref={list} role="tablist" aria-label="Seções da ficha" className="flex gap-1 overflow-x-auto overflow-y-hidden border-b border-zinc-800 [scrollbar-width:thin]">
      {order.map((key) => (
        <button
          key={key}
          type="button"
          role="tab"
          id={`tab-${key}`}
          aria-selected={value === key}
          aria-controls="sheet-panel"
          tabIndex={value === key ? 0 : -1}
          title="Arraste para mudar a ordem"
          onPointerDown={(e) => handlePointerDown(e, key)}
          onKeyDown={(e) => handleKeyDown(e, key)}
          onClick={() => !moved.current && onChange(key)}
          className={`flex shrink-0 select-none items-center border-b-3 px-2.5 py-2 font-display text-lg font-semibold leading-none transition-colors focus:outline-none focus-visible:bg-white/10 ${
            value === key ? "border-purple-500 text-white" : "border-transparent text-zinc-400 hover:text-white"
          } ${dragging === key ? "rounded-t-md bg-white/15 text-white" : ""} ${dragging ? "cursor-grabbing!" : ""}`}
        >
          {value === key && (
            <span data-grip className="-my-2 -ml-2 cursor-grab touch-none py-2 pl-1 pr-0.5 text-zinc-500">
              <GripVertical size={16} aria-hidden="true" />
            </span>
          )}
          {tabs[key]}
        </button>
      ))}
    </div>
  );
}
