import { Badge } from '@/components/ui/Badge';
import { STAGE_LABELS } from '@/lib/domain';
import type { PipelineStage } from '@/lib/types';

const STAGE_TONE: Record<PipelineStage, 'neutral' | 'blue' | 'amber' | 'green' | 'red'> = {
  NEW: 'neutral',
  QUALIFIED: 'blue',
  PROPOSAL: 'blue',
  NEGOTIATION: 'amber',
  WON: 'green',
  LOST: 'red',
};

export function StageBadge({ stage }: { stage: PipelineStage }) {
  return <Badge tone={STAGE_TONE[stage]}>{STAGE_LABELS[stage]}</Badge>;
}
