import apiClient from './client';
import { authService } from '../auth';
import type {
  AnalysisItemSummary,
  AnalysisRecordDetail,
  AnalysisSummaryStats,
} from '../../types/history';
import {
  mockAnalysisDetails,
  mockHistoryStats,
  mockHistorySummaries,
} from '../../data/mock/historyData';

/* ──────────────────────────────────────────────────────────────────────────────
 *  History API Service
 *
 *  Architecture: React → historyApi → FastAPI backend
 *
 *  Supports VITE_USE_MOCK_DATA=true for dev/demo, and connects directly
 *  to FastAPI at /api/history/* when connected to backend.
 * ────────────────────────────────────────────────────────────────────────────── */

const USE_MOCK = import.meta.env.VITE_USE_MOCK_DATA !== 'false';

function useMock(): boolean {
  return USE_MOCK || authService.isMockAuthEnabled();
}

async function delay(ms = 250): Promise<void> {
  if (useMock()) await new Promise((r) => setTimeout(r, ms));
}

export interface HistoryListParams {
  search?: string;
  status?: string;
  category?: string;
  dateRange?: string;
  page?: number;
  pageSize?: number;
}

export const historyApi = {
  /** GET /api/history — list analysis records with filtering */
  async getHistoryList(params: HistoryListParams = {}): Promise<{
    items: AnalysisItemSummary[];
    total: number;
  }> {
    if (useMock()) {
      await delay(300);
      let items = [...mockHistorySummaries];

      if (params.search?.trim()) {
        const q = params.search.trim().toLowerCase();
        items = items.filter(
          (item) =>
            item.question.toLowerCase().includes(q) ||
            item.summaryText.toLowerCase().includes(q) ||
            item.id.toLowerCase().includes(q) ||
            item.displayId.toLowerCase().includes(q)
        );
      }

      if (params.status && params.status !== 'All') {
        const stMap: Record<string, string> = {
          'Verified': 'verified',
          'Partially Verified': 'partially_verified',
          'Conflicting Evidence': 'conflicting',
          'Insufficient Evidence': 'insufficient',
          'Failed': 'failed',
        };
        const target = stMap[params.status] ?? params.status;
        items = items.filter((item) => item.status === target);
      }

      if (params.category && params.category !== 'All') {
        items = items.filter((item) => item.category === params.category);
      }

      return { items, total: items.length };
    }

    const { data } = await apiClient.get<{ items: AnalysisItemSummary[]; total: number }>(
      '/api/history',
      { params }
    );
    return data;
  },

  /** GET /api/history/summary — get overall stats */
  async getSummaryStats(): Promise<AnalysisSummaryStats> {
    if (useMock()) {
      await delay(150);
      return mockHistoryStats;
    }
    const { data } = await apiClient.get<AnalysisSummaryStats>('/api/history/summary');
    return data;
  },

  /** GET /api/history/{analysisId} — get full detailed decision analysis record */
  async getAnalysisDetail(analysisId: string): Promise<AnalysisRecordDetail> {
    if (useMock()) {
      await delay(350);
      const detail = mockAnalysisDetails[analysisId] ?? mockAnalysisDetails['ANL-2026-089'];
      if (!detail) throw new Error(`Analysis ${analysisId} not found`);
      return { ...detail, id: analysisId };
    }
    const { data } = await apiClient.get<AnalysisRecordDetail>(`/api/history/${analysisId}`);
    return data;
  },

  /** POST /api/history/{analysisId}/rerun — re-run an analysis (creates a NEW record) */
  async rerunAnalysis(analysisId: string): Promise<{ newAnalysisId: string }> {
    if (useMock()) {
      await delay(500);
      const newId = `ANL-${Date.now().toString().slice(-6)}`;
      return { newAnalysisId: newId };
    }
    const { data } = await apiClient.post<{ newAnalysisId: string }>(
      `/api/history/${analysisId}/rerun`
    );
    return data;
  },

  /** POST /api/history/{analysisId}/archive */
  async archiveAnalysis(analysisId: string): Promise<{ success: boolean }> {
    if (useMock()) {
      await delay(250);
      return { success: true };
    }
    const { data } = await apiClient.post<{ success: boolean }>(
      `/api/history/${analysisId}/archive`
    );
    return data;
  },
};
