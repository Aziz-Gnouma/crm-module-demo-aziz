import {
  Client,
  Opportunity,
  PipelineStage,
} from '../../generated/prisma/client';
import { ClientView, toClientView } from '../clients/client.presenter';
import {
  RiskReason,
  STAGE_PROBABILITY,
  computeRiskReasons,
} from './domain/opportunity-risk';

export type OpportunityWithClient = Opportunity & { client: Client };

export interface OpportunityView {
  id: string;
  title: string;
  amount: number;
  stage: PipelineStage;
  stageProbability: number;
  expectedCloseDate: string;
  atRisk: boolean;
  riskReasons: RiskReason[];
  clientId: string;
  client: ClientView;
  createdAt: string;
  updatedAt: string;
}

function toDateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function toOpportunityView(
  opportunity: OpportunityWithClient,
  now: Date = new Date(),
): OpportunityView {
  const riskReasons = computeRiskReasons(opportunity, now);

  return {
    id: opportunity.id,
    title: opportunity.title,
    amount: opportunity.amount.toNumber(),
    stage: opportunity.stage,
    stageProbability: STAGE_PROBABILITY[opportunity.stage],
    expectedCloseDate: toDateOnly(opportunity.expectedCloseDate),
    atRisk: riskReasons.length > 0,
    riskReasons,
    clientId: opportunity.clientId,
    client: toClientView(opportunity.client),
    createdAt: opportunity.createdAt.toISOString(),
    updatedAt: opportunity.updatedAt.toISOString(),
  };
}
