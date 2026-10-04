import apiClient from './client';
import type { EvidenceSource } from '../../types/evidence';

export const evidenceApi = {
  async getEvidence(queryId: string): Promise<EvidenceSource[]> {
    const { data } = await apiClient.get<EvidenceSource[]>(`/query/${encodeURIComponent(queryId)}/evidence`);
    return data;
  },
};
