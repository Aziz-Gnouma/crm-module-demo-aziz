import { Card } from '@/components/ui/Card';
import { STAGE_LABELS } from '@/lib/domain';
import { formatMoney } from '@/lib/format';
import type { PipelineSummary } from '@/lib/types';

function Stat({
  label,
  value,
  hint,
  accent,
}: {
  label: string;
  value: string;
  hint?: string;
  accent?: 'default' | 'red';
}) {
  return (
    <Card className="p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
        {label}
      </p>
      <p
        className={
          accent === 'red'
            ? 'mt-1 text-2xl font-semibold text-red-600'
            : 'mt-1 text-2xl font-semibold text-zinc-900'
        }
      >
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-zinc-500">{hint}</p>}
    </Card>
  );
}

export function PipelineSummaryView({ summary }: { summary: PipelineSummary }) {
  const maxStageValue = Math.max(1, ...summary.byStage.map((s) => s.value));

  return (
    <section className="space-y-4">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat
          label="Pipeline ouvert"
          value={formatMoney(summary.totalValue)}
          hint={`${summary.openCount} opportunité${summary.openCount > 1 ? 's' : ''}`}
        />
        <Stat
          label="Prévision pondérée"
          value={formatMoney(summary.weightedValue)}
          hint="Σ montant × probabilité d'étape"
        />
        <Stat
          label="À problème"
          value={formatMoney(summary.atRiskValue)}
          hint={`${summary.atRiskCount} opportunité${summary.atRiskCount > 1 ? 's' : ''}`}
          accent="red"
        />
        <Stat label="Gagné" value={formatMoney(summary.wonValue)} hint="Étape WON" />
      </div>

      <Card className="p-5">
        <p className="mb-3 text-sm font-semibold text-zinc-700">
          Répartition par étape
        </p>
        <div className="space-y-2">
          {summary.byStage.map((row) => (
            <div key={row.stage} className="flex items-center gap-3 text-sm">
              <span className="w-28 shrink-0 text-zinc-600">
                {STAGE_LABELS[row.stage]}
              </span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-zinc-100">
                <div
                  className="h-full rounded-full bg-zinc-800"
                  style={{ width: `${(row.value / maxStageValue) * 100}%` }}
                />
              </div>
              <span className="w-16 shrink-0 text-right tabular-nums text-zinc-500">
                {row.count}
              </span>
              <span className="w-24 shrink-0 text-right tabular-nums font-medium text-zinc-800">
                {formatMoney(row.value)}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </section>
  );
}
