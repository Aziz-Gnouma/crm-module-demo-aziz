import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getClient } from '@/lib/api/clients';
import { listOpportunities } from '@/lib/api/opportunities';
import { ApiError } from '@/lib/api/http';
import { ClientCard } from '@/components/clients/ClientCard';
import { OpportunityTable } from '@/components/opportunities/OpportunityTable';
import { DeleteClientButton } from '@/components/clients/DeleteClientButton';

export default async function ClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const client = await getClient(id).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  });

  const opportunities = await listOpportunities({ clientId: id, pageSize: 100 });

  return (
    <div className="space-y-6">
      <div>
        <Link href="/clients" className="text-sm text-zinc-500 hover:text-zinc-800">
          ← Clients
        </Link>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <h1 className="text-2xl font-semibold text-zinc-900">
          {client.displayName}
        </h1>
        <div className="flex items-center gap-2">
          <Link
            href={`/clients/${client.id}/edit`}
            className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100"
          >
            Modifier
          </Link>
          <DeleteClientButton id={client.id} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <ClientCard client={client} />
        </div>

        <div className="space-y-3 lg:col-span-2">
          <h2 className="text-sm font-semibold text-zinc-700">
            Opportunités ({opportunities.meta.total})
          </h2>
          {opportunities.data.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500">
              Aucune opportunité pour ce client.
            </div>
          ) : (
            <OpportunityTable items={opportunities.data} />
          )}
        </div>
      </div>
    </div>
  );
}
