import Link from 'next/link';
import { listClients } from '@/lib/api/clients';
import type { ClientType } from '@/lib/types';
import { ClientFilters } from '@/components/clients/ClientFilters';
import { ClientsTable } from '@/components/clients/ClientsTable';
import { Pagination } from '@/components/opportunities/Pagination';

const PAGE_SIZE = 10;

type SearchParams = Record<string, string | string[] | undefined>;

function single(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parseType(value: string | undefined): ClientType | undefined {
  return value === 'COMPANY' || value === 'INDIVIDUAL' ? value : undefined;
}

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(single(params.page)) || 1);

  const list = await listClients({
    type: parseType(single(params.type)),
    page,
    pageSize: PAGE_SIZE,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900">Clients</h1>
          <p className="text-sm text-zinc-500">
            Entreprises et particuliers suivis par l’équipe.
          </p>
        </div>
        <Link
          href="/clients/new"
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-zinc-700"
        >
          + Nouveau client
        </Link>
      </div>

      <div className="space-y-4">
        <ClientFilters />

        {list.data.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-12 text-center">
            <p className="text-sm font-medium text-zinc-700">
              Aucun client ne correspond aux filtres.
            </p>
            <p className="mt-1 text-sm text-zinc-500">
              Ajustez le filtre ou créez un nouveau client.
            </p>
          </div>
        ) : (
          <>
            <ClientsTable items={list.data} />
            <Pagination meta={list.meta} />
          </>
        )}
      </div>
    </div>
  );
}
