import { Badge } from '@/components/ui/Badge';
import { RISK_LABELS } from '@/lib/domain';
import type { RiskReason } from '@/lib/types';

export function RiskBadges({ reasons }: { reasons: RiskReason[] }) {
  if (reasons.length === 0) {
    return <span className="text-zinc-400">—</span>;
  }
  return (
    <span className="inline-flex flex-wrap gap-1">
      {reasons.map((reason) => (
        <Badge key={reason} tone="red">
          {RISK_LABELS[reason]}
        </Badge>
      ))}
    </span>
  );
}
