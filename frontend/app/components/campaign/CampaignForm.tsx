import { useState } from "react";
import type { FormEvent } from "react";
import ImageField from "~/components/ImageField";
import { campaignError } from "~/services/campaigns";
import { imageUrl } from "~/services/images";
import type { Campaign, CampaignValues } from "~/types/campaign";

const inputStyle =
  "w-full rounded-md border border-white/20 bg-[#111] px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500";

type Props = {
  campaign?: Campaign; // sem campanha, o formulário cria uma nova
  submitLabel: string;
  onSave: (values: CampaignValues) => Promise<void>;
  onCancel: () => void;
};

export default function CampaignForm({ campaign, submitLabel, onSave, onCancel }: Props) {
  const [name, setName] = useState(campaign?.name ?? "");
  const [description, setDescription] = useState(campaign?.description ?? "");
  const [image, setImage] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) {
      setError("Dê um nome à campanha.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSave({ name: name.trim(), description: description.trim(), image });
    } catch (err) {
      console.error("Erro ao salvar campanha:", err);
      setError(campaignError(err, "Não foi possível salvar a campanha. Tente novamente."));
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <fieldset disabled={saving} className="min-w-0 space-y-5">
        <label className="block space-y-1">
          <span className="text-sm font-bold">Nome</span>
          <input
            required
            maxLength={100}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputStyle}
          />
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-bold">Descrição</span>
          <textarea
            rows={6}
            maxLength={5000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={inputStyle}
          />
        </label>

        <ImageField
          currentUrl={campaign?.image_path ? imageUrl("campaign-images", campaign.image_path) : null}
          onChange={setImage}
        />
      </fieldset>

      {error && <p role="alert" className="text-red-400">{error}</p>}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="cursor-pointer rounded-lg bg-purple-600 px-5 py-2 text-sm font-medium text-white hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? "Salvando..." : submitLabel}
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={onCancel}
          className="cursor-pointer rounded-lg border border-zinc-700 px-5 py-2 text-sm hover:bg-zinc-800 disabled:opacity-50"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}
