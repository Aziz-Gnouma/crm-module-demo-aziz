import type { PipelineStage, ClientType, RiskReason } from './types';

export const OPEN_STAGES: PipelineStage[] = [
  'NEW',
  'QUALIFIED',
  'PROPOSAL',
  'NEGOTIATION',
];

export const ALL_STAGES: PipelineStage[] = [...OPEN_STAGES, 'WON', 'LOST'];

export const STAGE_LABELS: Record<PipelineStage, string> = {
  NEW: 'Nouveau',
  QUALIFIED: 'Qualifié',
  PROPOSAL: 'Proposition',
  NEGOTIATION: 'Négociation',
  WON: 'Gagné',
  LOST: 'Perdu',
};

export const CLIENT_TYPE_LABELS: Record<ClientType, string> = {
  COMPANY: 'Entreprise',
  INDIVIDUAL: 'Particulier',
};

export const RISK_LABELS: Record<RiskReason, string> = {
  OVERDUE: 'En retard',
  STALE: 'Stagnante',
};

export function stageLabel(stage: PipelineStage): string {
  return STAGE_LABELS[stage];
}
