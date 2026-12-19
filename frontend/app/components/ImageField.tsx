import { useEffect, useState } from "react";

const MAX_IMAGE_MB = 5; // limite do armazenamento
const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];

// Escolha de imagem com prévia. "currentUrl" é a imagem já salva, se houver.
export default function ImageField({
  currentUrl,
  onChange,
}: {
  currentUrl: string | null;
  onChange: (file: File | null) => void;
}) {
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!image) return;
    const url = URL.createObjectURL(image);
    setPreview(url);
    return () => {
      URL.revokeObjectURL(url);
      setPreview(null);
    };
  }, [image]);

  function handleImage(input: HTMLInputElement) {
    const file = input.files?.[0] ?? null;
    let problem: string | null = null;
    if (file && !IMAGE_TYPES.includes(file.type)) problem = "Use uma imagem PNG, JPG, WebP ou GIF.";
    else if (file && file.size > MAX_IMAGE_MB * 1024 * 1024)
      problem = `A imagem pode ter no máximo ${MAX_IMAGE_MB} MB.`;
    if (problem) input.value = "";

    const accepted = problem ? null : file;
    setError(problem);
    setImage(accepted);
    onChange(accepted);
  }

  const shown = preview ?? currentUrl;

  return (
    <div className="space-y-2">
      {shown && <img src={shown} alt="Prévia da imagem" className="h-44 w-full rounded-md object-cover" />}
      <label className="block space-y-1">
        <span className="text-sm font-bold">Imagem (opcional, até {MAX_IMAGE_MB} MB)</span>
        <input
          type="file"
          accept={IMAGE_TYPES.join(",")}
          onChange={(e) => handleImage(e.currentTarget)}
          className="block w-full cursor-pointer text-sm text-zinc-400 file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-zinc-800 file:px-3 file:py-2 file:text-white"
        />
      </label>
      {error && <p role="alert" className="text-red-400">{error}</p>}
    </div>
  );
}
