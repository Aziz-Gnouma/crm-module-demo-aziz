import { PipelineStage } from '../../../generated/prisma/client';

export const STALE_THRESHOLD_DAYS = 30;

export const TERMINAL_STAGES: readonly PipelineStage[] = [
  PipelineStage.WON,
  PipelineStage.LOST,
];

export const STAGE_PROBABILITY: Record<PipelineStage, number> = {
  [PipelineStage.NEW]: 0.1,
  [PipelineStage.QUALIFIED]: 0.3,
  [PipelineStage.PROPOSAL]: 0.5,
  [PipelineStage.NEGOTIATION]: 0.7,
  [PipelineStage.WON]: 1,
  [PipelineStage.LOST]: 0,
};

export type RiskReason = 'OVERDUE' | 'STALE';

export function isOpen(stage: PipelineStage): boolean {
  return !TERMINAL_STAGES.includes(stage);
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function startOfDay(date: Date): Date {
  return new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()),
  );
}

export function staleThresholdDate(now: Date): Date {
  return new Date(now.getTime() - STALE_THRESHOLD_DAYS * MS_PER_DAY);
}

interface RiskInput {
  stage: PipelineStage;
  expectedCloseDate: Date;
  updatedAt: Date;
}

export function computeRiskReasons(
  opportunity: RiskInput,
  now: Date = new Date(),
): RiskReason[] {
  if (!isOpen(opportunity.stage)) {
    return [];
  }

  const reasons: RiskReason[] = [];

  if (opportunity.expectedCloseDate.getTime() < startOfDay(now).getTime()) {
    reasons.push('OVERDUE');
  }

  if (opportunity.updatedAt.getTime() < staleThresholdDate(now).getTime()) {
    reasons.push('STALE');
  }

  return reasons;
}
