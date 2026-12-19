import { useCallback, useEffect, useRef, useState } from "react";
import { withRuleChanges } from "~/lib/rules";
import { updateCharacter } from "~/services/resources";
import type { CharacterUpdate, CharacterWithRelations } from "~/types/character";

const SAVE_DELAY = 600;

export type SaveStatus = "saved" | "saving" | "error";
// "relations" atualiza só a tela, como o objeto da trilha que acompanha path_id
export type UpdateSheet = (
  changes: CharacterUpdate,
  relations?: Partial<Pick<CharacterWithRelations, "path">>,
) => void;

// Mantém a ficha em memória e salva sozinha pouco depois da última alteração.
// Só os campos alterados são enviados; se falhar, ficam guardados para tentar de novo.
export function useCharacterSheet(initial: CharacterWithRelations) {
  const [character, setCharacter] = useState(initial);
  const [status, setStatus] = useState<SaveStatus>("saved");

  const id = initial.id;
  const latest = useRef(initial);
  const pending = useRef<CharacterUpdate>({});
  const saving = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const save = useCallback(async () => {
    clearTimeout(timer.current);
    if (saving.current) return; // o envio em andamento continua com o que faltar

    saving.current = true;
    while (Object.keys(pending.current).length > 0) {
      const batch = pending.current;
      pending.current = {};
      setStatus("saving");

      try {
        await updateCharacter(id, batch);
      } catch (err) {
        console.error("Erro ao salvar ficha:", err);
        pending.current = { ...batch, ...pending.current };
        saving.current = false;
        setStatus("error");
        return;
      }
    }
    saving.current = false;
    setStatus("saved");
  }, [id]);

  const update: UpdateSheet = useCallback(
    (changes, relations) => {
      const complete = withRuleChanges(latest.current, changes);
      latest.current = { ...latest.current, ...complete, ...relations };
      setCharacter(latest.current);
      pending.current = { ...pending.current, ...complete };
      setStatus("saving");
      clearTimeout(timer.current);
      timer.current = setTimeout(() => void save(), SAVE_DELAY);
    },
    [save],
  );

  useEffect(() => {
    function warnUnsaved(event: BeforeUnloadEvent) {
      if (!saving.current && Object.keys(pending.current).length === 0) return;
      void save();
      event.preventDefault();
    }

    window.addEventListener("beforeunload", warnUnsaved);
    return () => {
      window.removeEventListener("beforeunload", warnUnsaved);
      void save(); // saiu da ficha antes do tempo de espera
    };
  }, [save]);

  return { character, update, status, retry: save };
}
