import Link from 'next/link';
import { listOpportunities, getPipelineSummary } from '@/lib/api/opportunities';
import { ALL_STAGES } from '@/lib/domain';
import type { ClientType, PipelineStage } from '@/lib/types';
import { PipelineSummaryView } from '@/components/opportunities/PipelineSummary';
import { OpportunityFilters } from '@/components/opportunities/OpportunityFilters';
import { OpportunityTable } from '@/components/opportunities/OpportunityTable';
import { Pagination } from '@/components/opportunities/Pagination';

const PAGE_SIZE = 10;

type SearchParams = Record<string, string | string[] | undefined>;

function single(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parseStage(value: string | undefined): PipelineStage | undefined {
  return ALL_STAGES.find((s) => s === value);
}

function parseClientType(value: string | undefined): ClientType | undefined {
  return value === 'COMPANY' || value === 'INDIVIDUAL' ? value : undefined;
}

export default async function OpportunitiesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(single(params.page)) || 1);

  const [summary, list] = await Promise.all([
    getPipelineSummary(),
    listOpportunities({
      stage: parseStage(single(params.stage)),
      clientType: parseClientType(single(params.clientType)),
      atRisk: single(params.atRisk) === 'true',
      page,
      pageSize: PAGE_SIZE,
    }),
  ]);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900">Opportunités</h1>
          <p className="text-sm text-zinc-500">
            Pipeline commercial et suivi des deals à risque.
          </p>
        </div>
        <Link
          href="/opportunities/new"
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-zinc-700"
        >
          + Nouvelle opportunité
        </Link>
      </div>

      <PipelineSummaryView summary={summary} />

      <div className="space-y-4">
        <OpportunityFilters />

        {list.data.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-12 text-center">
            <p className="text-sm font-medium text-zinc-700">
              Aucune opportunité ne correspond aux filtres.
            </p>
            <p className="mt-1 text-sm text-zinc-500">
              Ajustez les filtres ou créez une nouvelle opportunité.
            </p>
          </div>
        ) : (
          <>
            <OpportunityTable items={list.data} />
            <Pagination meta={list.meta} />
          </>
        )}
      </div>
    </div>
  );
}
