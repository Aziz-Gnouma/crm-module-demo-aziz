import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { ClientForm } from '@/components/clients/ClientForm';
import { createClientAction } from '../actions';

export default function NewClientPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link href="/clients" className="text-sm text-zinc-500 hover:text-zinc-800">
          ← Clients
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-zinc-900">
          Nouveau client
        </h1>
      </div>

      <Card className="p-6">
        <ClientForm action={createClientAction} submitLabel="Créer le client" />
      </Card>
    </div>
  );
}
