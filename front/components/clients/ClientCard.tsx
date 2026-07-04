import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { CLIENT_TYPE_LABELS } from '@/lib/domain';
import type { Client } from '@/lib/types';

function Row({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <div className="flex justify-between gap-4 py-1.5 text-sm">
      <span className="text-zinc-500">{label}</span>
      <span className="text-right font-medium text-zinc-800">{value}</span>
    </div>
  );
}

export function ClientCard({ client }: { client: Client }) {
  return (
    <Card className="p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-zinc-700">Client</h2>
        <Badge tone={client.type === 'COMPANY' ? 'blue' : 'neutral'}>
          {CLIENT_TYPE_LABELS[client.type]}
        </Badge>
      </div>
      <p className="text-lg font-semibold text-zinc-900">{client.displayName}</p>
      <div className="mt-3 divide-y divide-zinc-100 border-t border-zinc-100">
        <Row label="Email" value={client.email} />
        <Row label="Téléphone" value={client.phone} />
        <Row label="SIRET" value={client.siret} />
        <Row label="Secteur" value={client.industry} />
        <Row label="Notes" value={client.notes} />
      </div>
    </Card>
  );
}
