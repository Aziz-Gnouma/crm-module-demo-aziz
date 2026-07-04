import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';
import { CLIENT_TYPE_LABELS } from '@/lib/domain';
import { formatDate, formatMoney } from '@/lib/format';
import { cn } from '@/lib/cn';
import type { Opportunity } from '@/lib/types';
import { StageBadge } from './StageBadge';
import { RiskBadges } from './RiskBadge';

export function OpportunityTable({ items }: { items: Opportunity[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white shadow-sm">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-zinc-200 text-left text-xs uppercase tracking-wide text-zinc-500">
            <th className="px-4 py-3 font-medium">Opportunité</th>
            <th className="px-4 py-3 font-medium">Client</th>
            <th className="px-4 py-3 font-medium">Étape</th>
            <th className="px-4 py-3 text-right font-medium">Montant</th>
            <th className="px-4 py-3 font-medium">Signature prévue</th>
            <th className="px-4 py-3 font-medium">Risque</th>
          </tr>
        </thead>
        <tbody>
          {items.map((opp) => (
            <tr
              key={opp.id}
              className={cn(
                'border-b border-zinc-100 last:border-0 hover:bg-zinc-50',
                opp.atRisk && 'bg-red-50/40 hover:bg-red-50',
              )}
            >
              <td className="px-4 py-3">
                <Link
                  href={`/opportunities/${opp.id}`}
                  className="font-medium text-zinc-900 hover:underline"
                >
                  {opp.title}
                </Link>
              </td>
              <td className="px-4 py-3">
                <div className="flex flex-col">
                  <span className="text-zinc-800">{opp.client.displayName}</span>
                  <span className="text-xs text-zinc-500">
                    {CLIENT_TYPE_LABELS[opp.client.type]}
                  </span>
                </div>
              </td>
              <td className="px-4 py-3">
                <StageBadge stage={opp.stage} />
              </td>
              <td className="px-4 py-3 text-right font-medium tabular-nums text-zinc-900">
                {formatMoney(opp.amount)}
              </td>
              <td className="px-4 py-3">
                <span className={opp.atRisk ? 'text-red-600' : 'text-zinc-700'}>
                  {formatDate(opp.expectedCloseDate)}
                </span>
              </td>
              <td className="px-4 py-3">
                {opp.atRisk ? (
                  <RiskBadges reasons={opp.riskReasons} />
                ) : (
                  <Badge tone="green">Sain</Badge>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
