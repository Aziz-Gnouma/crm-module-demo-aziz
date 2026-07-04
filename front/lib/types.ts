export type ClientType = 'COMPANY' | 'INDIVIDUAL';

export type PipelineStage =
  | 'NEW'
  | 'QUALIFIED'
  | 'PROPOSAL'
  | 'NEGOTIATION'
  | 'WON'
  | 'LOST';

export type RiskReason = 'OVERDUE' | 'STALE';

export interface Client {
  id: string;
  type: ClientType;
  displayName: string;
  email: string | null;
  phone: string | null;
  notes: string | null;
  companyName: string | null;
  siret: string | null;
  industry: string | null;
  firstName: string | null;
  lastName: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Opportunity {
  id: string;
  title: string;
  amount: number;
  stage: PipelineStage;
  stageProbability: number;
  expectedCloseDate: string;
  atRisk: boolean;
  riskReasons: RiskReason[];
  clientId: string;
  client: Client;
  createdAt: string;
  updatedAt: string;
}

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

export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T> {
  data: T[];
  meta: PaginationMeta;
}
