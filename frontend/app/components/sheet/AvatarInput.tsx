import { useState } from "react";
import type { ChangeEvent } from "react";
import { Camera } from "lucide-react";
import CharacterAvatar from "~/components/CharacterAvatar";
import { uploadAvatar } from "~/services/avatars";
import type { Character } from "~/types/character";

const MAX_MB = 5; // limite do armazenamento
const TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];

// Retrato da ficha; clicar troca a foto
export default function AvatarInput({
  character,
  onChange,
}: {
  character: Character;
  onChange: (url: string) => void;
}) {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    if (!TYPES.includes(file.type)) return setError("Use PNG, JPG, WebP ou GIF.");
    if (file.size > MAX_MB * 1024 * 1024) return setError(`Máximo de ${MAX_MB} MB.`);

    setSending(true);
    setError(null);
    try {
      onChange(await uploadAvatar(character.user_id, file));
    } catch (err) {
      console.error("Erro ao enviar foto:", err);
      setError("A foto não foi enviada.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="w-16 shrink-0">
      <label className="group relative block has-enabled:cursor-pointer has-focus-visible:ring-2 has-focus-visible:ring-purple-500">
        <CharacterAvatar name={character.name} url={character.avatar_url} />
        <span
          className={`absolute inset-0 flex items-center justify-center bg-black/60 ${
            sending ? "animate-pulse" : "opacity-0 group-hover:group-has-enabled:opacity-100"
          }`}
        >
          <Camera size={20} />
        </span>
        <input
          type="file"
          accept={TYPES.join(",")}
          aria-label="Trocar foto do agente"
          disabled={sending}
          onChange={(e) => void handleFile(e)}
          className="sr-only"
        />
      </label>
      {error && <p role="alert" className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
  );
}
