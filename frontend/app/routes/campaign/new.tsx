import { Navigate, useNavigate } from "react-router";
import CampaignForm from "~/components/campaign/CampaignForm";
import { useAuth } from "~/services/auth";
import { insertCampaign } from "~/services/campaigns";

export function meta() {
  return [{ title: "Nova campanha · C.R.I.S." }];
}

export default function NewCampaign() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <main className="mx-auto max-w-2xl space-y-6 px-6 py-10">
      <header>
        <h1 className="text-5xl font-bold leading-none">Nova campanha</h1>
        <p className="mt-1 text-sm text-zinc-400">Você será o mestre.</p>
      </header>
      <CampaignForm
        submitLabel="Criar campanha"
        onSave={async (values) => {
          const campaign = await insertCampaign(user.id, values);
          navigate(`/campaigns/${campaign.id}`, { replace: true });
        }}
        onCancel={() => navigate("/campaigns")}
      />
    </main>
  );
}
