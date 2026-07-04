import Link from 'next/link';
import { listClients } from '@/lib/api/clients';
import { Card } from '@/components/ui/Card';
import { OpportunityForm } from '@/components/opportunities/OpportunityForm';
import { createOpportunityAction } from '../actions';

export default async function NewOpportunityPage() {
  const clients = await listClients();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link
          href="/opportunities"
          className="text-sm text-zinc-500 hover:text-zinc-800"
        >
          ← Opportunités
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-zinc-900">
          Nouvelle opportunité
        </h1>
      </div>

      <Card className="p-6">
        <OpportunityForm
          clients={clients.data}
          action={createOpportunityAction}
          submitLabel="Créer l’opportunité"
        />
      </Card>
    </div>
  );
}
