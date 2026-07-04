import { Opportunity, PipelineStage } from '../../generated/prisma/client';
import {
  STAGE_PROBABILITY,
  computeRiskReasons,
  isOpen,
} from './domain/opportunity-risk';

export interface StageBreakdown {
  stage: PipelineStage;
  count: number;
  value: number;
}

export interface PipelineSummary {
  openCount: number;
  totalValue: number;
  weightedValue: number;
  atRiskCount: number;
  atRiskValue: number;
  wonValue: number;
  byStage: StageBreakdown[];
  generatedAt: string;
}

const ROUND = (n: number): number => Math.round(n * 100) / 100;

export function buildPipelineSummary(
  opportunities: Opportunity[],
  now: Date = new Date(),
): PipelineSummary {
  const byStage = new Map<PipelineStage, StageBreakdown>();
  let totalValue = 0;
  let weightedValue = 0;
  let openCount = 0;
  let atRiskCount = 0;
  let atRiskValue = 0;
  let wonValue = 0;

  for (const opp of opportunities) {
    const amount = opp.amount.toNumber();

    const bucket = byStage.get(opp.stage) ?? {
      stage: opp.stage,
      count: 0,
      value: 0,
    };
    bucket.count += 1;
    bucket.value = ROUND(bucket.value + amount);
    byStage.set(opp.stage, bucket);

    if (opp.stage === PipelineStage.WON) {
      wonValue += amount;
    }

    if (!isOpen(opp.stage)) {
      continue;
    }

    openCount += 1;
    totalValue += amount;
    weightedValue += amount * STAGE_PROBABILITY[opp.stage];

    if (computeRiskReasons(opp, now).length > 0) {
      atRiskCount += 1;
      atRiskValue += amount;
    }
  }

  return {
    openCount,
    totalValue: ROUND(totalValue),
    weightedValue: ROUND(weightedValue),
    atRiskCount,
    atRiskValue: ROUND(atRiskValue),
    wonValue: ROUND(wonValue),
    byStage: orderedStages(byStage),
    generatedAt: now.toISOString(),
  };
}

function orderedStages(
  byStage: Map<PipelineStage, StageBreakdown>,
): StageBreakdown[] {
  const order: PipelineStage[] = [
    PipelineStage.NEW,
    PipelineStage.QUALIFIED,
    PipelineStage.PROPOSAL,
    PipelineStage.NEGOTIATION,
    PipelineStage.WON,
    PipelineStage.LOST,
  ];
  return order.map(
    (stage) => byStage.get(stage) ?? { stage, count: 0, value: 0 },
  );
}
