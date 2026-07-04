import { http } from './http';
import type {
  ClientType,
  Opportunity,
  Paginated,
  PipelineStage,
  PipelineSummary,
} from '../types';

export interface OpportunityFilters {
  stage?: PipelineStage;
  clientType?: ClientType;
  clientId?: string;
  atRisk?: boolean;
  page?: number;
  pageSize?: number;
}

export interface OpportunityInput {
  title: string;
  amount: number;
  stage?: PipelineStage;
  expectedCloseDate: string;
  clientId: string;
}

export function listOpportunities(
  filters: OpportunityFilters = {},
): Promise<Paginated<Opportunity>> {
  return http.get<Paginated<Opportunity>>('/opportunities', {
    stage: filters.stage,
    clientType: filters.clientType,
    clientId: filters.clientId,
    atRisk: filters.atRisk ? 'true' : undefined,
    page: filters.page,
    pageSize: filters.pageSize,
  });
}

export function getPipelineSummary(): Promise<PipelineSummary> {
  return http.get<PipelineSummary>('/opportunities/pipeline-summary');
}

export function getOpportunity(id: string): Promise<Opportunity> {
  return http.get<Opportunity>(`/opportunities/${id}`);
}

export function createOpportunity(
  input: OpportunityInput,
): Promise<Opportunity> {
  return http.post<Opportunity>('/opportunities', input);
}

export function updateOpportunity(
  id: string,
  input: Partial<OpportunityInput>,
): Promise<Opportunity> {
  return http.patch<Opportunity>(`/opportunities/${id}`, input);
}

export function deleteOpportunity(id: string): Promise<void> {
  return http.delete<void>(`/opportunities/${id}`);
}
