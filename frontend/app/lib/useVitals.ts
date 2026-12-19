import { useCallback, useEffect, useRef, useState } from "react";

const SAVE_DELAY = 400;

export type Vitals = { health: number; determination: number };

// Vida e determinação mudadas pelo mestre. A tela responde na hora e vários cliques
// seguidos viram um envio só. "save" deve atualizar os valores salvos antes de terminar.
export function useVitals(saved: Vitals, save: (changes: Partial<Vitals>) => Promise<void>) {
  const [draft, setDraft] = useState<Partial<Vitals>>({});
  const [failed, setFailed] = useState(false);

  const pending = useRef<Partial<Vitals>>({});
  const sending = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const latestSave = useRef(save);

  useEffect(() => {
    latestSave.current = save;
  }, [save]);

  const flush = useCallback(async () => {
    clearTimeout(timer.current);
    if (sending.current) return; // o envio em andamento continua com o que faltar

    sending.current = true;
    while (Object.keys(pending.current).length > 0) {
      const batch = pending.current;
      pending.current = {};
      try {
        await latestSave.current(batch);
        setFailed(false);
      } catch (err) {
        console.error("Erro ao salvar vida ou determinação:", err);
        pending.current = {};
        setFailed(true);
      }
      setDraft(pending.current); // sem nada pendente, volta a valer o que está salvo
    }
    sending.current = false;
  }, []);

  const change = useCallback(
    (changes: Partial<Vitals>) => {
      pending.current = { ...pending.current, ...changes };
      setDraft((current) => ({ ...current, ...changes }));
      clearTimeout(timer.current);
      timer.current = setTimeout(() => void flush(), SAVE_DELAY);
    },
    [flush],
  );

  useEffect(() => () => void flush(), [flush]); // saiu da tela antes do tempo de espera

  return { vitals: { ...saved, ...draft }, change, failed };
}
