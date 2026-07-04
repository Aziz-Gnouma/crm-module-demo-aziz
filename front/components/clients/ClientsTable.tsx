import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';
import { CLIENT_TYPE_LABELS } from '@/lib/domain';
import type { Client } from '@/lib/types';

export function ClientsTable({ items }: { items: Client[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white shadow-sm">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-zinc-200 text-left text-xs uppercase tracking-wide text-zinc-500">
            <th className="px-4 py-3 font-medium">Client</th>
            <th className="px-4 py-3 font-medium">Type</th>
            <th className="px-4 py-3 font-medium">Email</th>
            <th className="px-4 py-3 font-medium">Téléphone</th>
            <th className="px-4 py-3 font-medium">SIRET</th>
          </tr>
        </thead>
        <tbody>
          {items.map((client) => (
            <tr
              key={client.id}
              className="border-b border-zinc-100 last:border-0 hover:bg-zinc-50"
            >
              <td className="px-4 py-3">
                <Link
                  href={`/clients/${client.id}`}
                  className="font-medium text-zinc-900 hover:underline"
                >
                  {client.displayName}
                </Link>
              </td>
              <td className="px-4 py-3">
                <Badge tone={client.type === 'COMPANY' ? 'blue' : 'neutral'}>
                  {CLIENT_TYPE_LABELS[client.type]}
                </Badge>
              </td>
              <td className="px-4 py-3 text-zinc-700">{client.email ?? '—'}</td>
              <td className="px-4 py-3 text-zinc-700">{client.phone ?? '—'}</td>
              <td className="px-4 py-3 tabular-nums text-zinc-700">
                {client.siret ?? '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
