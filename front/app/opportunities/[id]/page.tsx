import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getOpportunity } from '@/lib/api/opportunities';
import { ApiError } from '@/lib/api/http';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { StageBadge } from '@/components/opportunities/StageBadge';
import { RiskBadges } from '@/components/opportunities/RiskBadge';
import { DeleteOpportunityButton } from '@/components/opportunities/DeleteOpportunityButton';
import { ClientCard } from '@/components/clients/ClientCard';
import { formatDate, formatMoney, formatPercent } from '@/lib/format';

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 py-2 text-sm">
      <span className="text-zinc-500">{label}</span>
      <span className="text-right font-medium text-zinc-900">{value}</span>
    </div>
  );
}

export default async function OpportunityDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const opportunity = await getOpportunity(id).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  });

  const weighted = opportunity.amount * opportunity.stageProbability;

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/opportunities"
          className="text-sm text-zinc-500 hover:text-zinc-800"
        >
          ← Opportunités
        </Link>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-zinc-900">
            {opportunity.title}
          </h1>
          <div className="flex flex-wrap items-center gap-2">
            <StageBadge stage={opportunity.stage} />
            {opportunity.atRisk ? (
              <RiskBadges reasons={opportunity.riskReasons} />
            ) : (
              <Badge tone="green">Sain</Badge>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/opportunities/${opportunity.id}/edit`}
            className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100"
          >
            Modifier
          </Link>
          <DeleteOpportunityButton id={opportunity.id} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-3 text-sm font-semibold text-zinc-700">
            Détails de l’opportunité
          </h2>
          <div className="divide-y divide-zinc-100">
            <DetailRow label="Montant" value={formatMoney(opportunity.amount, true)} />
            <DetailRow
              label="Probabilité d’étape"
              value={formatPercent(opportunity.stageProbability)}
            />
            <DetailRow label="Valeur pondérée" value={formatMoney(weighted, true)} />
            <DetailRow
              label="Signature prévue"
              value={formatDate(opportunity.expectedCloseDate)}
            />
            <DetailRow
              label="Dernière mise à jour"
              value={formatDate(opportunity.updatedAt)}
            />
          </div>
        </Card>

        <ClientCard client={opportunity.client} />
      </div>
    </div>
  );
}
