import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getClient } from '@/lib/api/clients';
import { ApiError } from '@/lib/api/http';
import { Card } from '@/components/ui/Card';
import { ClientForm } from '@/components/clients/ClientForm';
import { updateClientAction } from '../../actions';

export default async function EditClientPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const client = await getClient(id).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  });

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link
          href={`/clients/${id}`}
          className="text-sm text-zinc-500 hover:text-zinc-800"
        >
          ← Retour au détail
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-zinc-900">
          Modifier le client
        </h1>
      </div>

      <Card className="p-6">
        <ClientForm
          action={updateClientAction.bind(null, id)}
          initial={client}
          submitLabel="Enregistrer"
        />
      </Card>
    </div>
  );
}
