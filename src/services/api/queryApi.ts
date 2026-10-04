import apiClient from './client';
import { authService } from '../auth';
import type {
  QueryRequest,
  QuerySubmissionResponse,
  QuerySummary,
  SpecialistAnalysis,
  SpecialistEvidenceSource,
  SpecialistRelatedEntity,
} from '../../types/query';

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function isSpecialistEvidenceSource(value: unknown): value is SpecialistEvidenceSource {
  if (!value || typeof value !== 'object') return false;
  const source = value as Partial<SpecialistEvidenceSource>;
  return typeof source.id === 'string'
    && typeof source.title === 'string'
    && (source.documentType === undefined || typeof source.documentType === 'string')
    && (source.relevantPages === undefined || typeof source.relevantPages === 'string')
    && (source.section === undefined || typeof source.section === 'string')
    && (source.status === undefined
      || source.status === 'verified'
      || source.status === 'partially_verified'
      || source.status === 'conflicting_evidence'
      || source.status === 'insufficient_evidence');
}

function isSpecialistRelatedEntity(value: unknown): value is SpecialistRelatedEntity {
  if (!value || typeof value !== 'object') return false;
  const entity = value as Partial<SpecialistRelatedEntity>;
  return typeof entity.id === 'string'
    && typeof entity.label === 'string'
    && typeof entity.type === 'string'
    && (entity.relationship === undefined || typeof entity.relationship === 'string');
}

function isSpecialistAnalysis(value: unknown): value is SpecialistAnalysis {
  if (!value || typeof value !== 'object') return false;
  const analysis = value as Partial<SpecialistAnalysis>;
  return (analysis.id === 'risk'
      || analysis.id === 'infrastructure'
      || analysis.id === 'budget'
      || analysis.id === 'policy'
      || analysis.id === 'mitigation')
    && (analysis.status === 'processing' || analysis.status === 'completed' || analysis.status === 'unavailable')
    && (analysis.summary === undefined || typeof analysis.summary === 'string')
    && (analysis.keyFindings === undefined || isStringArray(analysis.keyFindings))
    && (analysis.riskFactors === undefined || isStringArray(analysis.riskFactors))
    && (analysis.constraints === undefined || isStringArray(analysis.constraints))
    && (analysis.evidenceSources === undefined
      || (Array.isArray(analysis.evidenceSources) && analysis.evidenceSources.every(isSpecialistEvidenceSource)))
    && (analysis.relatedEntities === undefined
      || (Array.isArray(analysis.relatedEntities) && analysis.relatedEntities.every(isSpecialistRelatedEntity)));
}

function isQuerySubmissionResponse(value: unknown): value is QuerySubmissionResponse {
  if (!value || typeof value !== 'object') return false;
  const response = value as Partial<QuerySubmissionResponse>;
  return typeof response.queryId === 'string'
    && (response.status === 'submitted' || response.status === 'processing' || response.status === 'completed');
}

function isQuerySummary(value: unknown): value is QuerySummary {
  if (!value || typeof value !== 'object') return false;
  const query = value as Partial<QuerySummary>;
  const validBase = typeof query.id === 'string'
    && typeof query.question === 'string'
    && typeof query.submittedAt === 'string'
    && (query.status === 'verified'
      || query.status === 'partially_verified'
      || query.status === 'conflicting_evidence'
      || query.status === 'insufficient_evidence');
  if (!validBase) return false;

  return (query.synthesis === undefined || typeof query.synthesis === 'string')
    && (query.recommendation === undefined || typeof query.recommendation === 'string')
    && (query.specialistInputCount === undefined || (Number.isInteger(query.specialistInputCount) && query.specialistInputCount >= 0))
    && (query.confidenceScore === undefined || (Number.isFinite(query.confidenceScore) && query.confidenceScore >= 0 && query.confidenceScore <= 100))
    && (query.processingTimeSeconds === undefined || (Number.isFinite(query.processingTimeSeconds) && query.processingTimeSeconds >= 0))
    && (query.specialistAnalyses === undefined || (Array.isArray(query.specialistAnalyses) && query.specialistAnalyses.every(isSpecialistAnalysis)));
}

export const queryApi = {
  async submitQuery(payload: QueryRequest): Promise<QuerySummary> {
    if (authService.isMockAuthEnabled()) {
      throw new Error('Question analysis requires the Oracle backend. Set VITE_USE_MOCK_AUTH=false and configure VITE_API_BASE_URL.');
    }
    const { data } = await apiClient.post<unknown>('/query', payload);
    if (isQuerySummary(data)) return data;
    if (isQuerySubmissionResponse(data)) return this.getQuery(data.queryId);
    throw new Error('The query service returned an invalid response. Expected a query summary or a queryId and submission status.');
  },
  async getQuery(id: string): Promise<QuerySummary> {
    if (authService.isMockAuthEnabled()) {
      throw new Error('Query details require the Oracle backend. Set VITE_USE_MOCK_AUTH=false and configure VITE_API_BASE_URL.');
    }
    const { data } = await apiClient.get<unknown>(`/query/${encodeURIComponent(id)}`);
    if (!isQuerySummary(data)) {
      throw new Error('The query service returned an invalid response. Expected an id, question, status, submittedAt, and valid optional analysis details.');
    }
    return data;
  },
};
