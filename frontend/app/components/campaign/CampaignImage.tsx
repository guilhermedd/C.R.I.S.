import { Map as MapIcon } from "lucide-react";
import { imageUrl } from "~/services/images";

export default function CampaignImage({
  path,
  className,
}: {
  path: string | null;
  className: string;
}) {
  return (
    <div className={`flex items-center justify-center overflow-hidden bg-zinc-800 ${className}`}>
      {path ? (
        <img src={imageUrl("campaign-images", path)} alt="" className="h-full w-full object-cover" />
      ) : (
        <MapIcon size={48} className="text-zinc-600" />
      )}
    </div>
  );
}
