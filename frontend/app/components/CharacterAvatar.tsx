import { UserRound } from "lucide-react";

export default function CharacterAvatar({ name, url }: { name: string; url: string | null }) {
  return (
    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden border border-white/40 bg-zinc-800">
      {url ? (
        <img src={url} alt={name} className="h-full w-full object-cover" />
      ) : (
        <UserRound size={32} className="text-zinc-500" />
      )}
    </div>
  );
}
