import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getOpportunity } from '@/lib/api/opportunities';
import { listClients } from '@/lib/api/clients';
import { ApiError } from '@/lib/api/http';
import { Card } from '@/components/ui/Card';
import { OpportunityForm } from '@/components/opportunities/OpportunityForm';
import { updateOpportunityAction } from '../../actions';

export default async function EditOpportunityPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [opportunity, clients] = await Promise.all([
    getOpportunity(id).catch((error: unknown) => {
      if (error instanceof ApiError && error.status === 404) notFound();
      throw error;
    }),
    listClients(),
  ]);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link
          href={`/opportunities/${id}`}
          className="text-sm text-zinc-500 hover:text-zinc-800"
        >
          ← Retour au détail
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-zinc-900">
          Modifier l’opportunité
        </h1>
      </div>

      <Card className="p-6">
        <OpportunityForm
          clients={clients.data}
          action={updateOpportunityAction.bind(null, id)}
          initial={opportunity}
          submitLabel="Enregistrer"
        />
      </Card>
    </div>
  );
}
