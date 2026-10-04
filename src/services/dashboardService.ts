import { dashboardApi } from './api/dashboardApi';
import { authService } from './auth';
import type { DashboardOverview } from '../types/dashboard';

export const dashboardService = {
  getOverview(): Promise<DashboardOverview> {
    if (authService.isMockAuthEnabled()) {
      return Promise.resolve({
        metrics: {
          documentsIndexed: 0,
          graphEntities: 0,
          evidenceSources: 0,
          recentAnalyses: 0,
        },
        recentAnalyses: [],
        recentActivity: [],
        knowledgeBase: {
          documentsProcessed: 0,
          documentsTotal: 0,
          evidenceVerified: 0,
          evidenceTotal: 0,
          graphEntities: 0,
          graphRelationships: 0,
          lastSync: '',
        },
        systemStatus: {
          documentProcessing: 'unavailable',
          knowledgeGraph: 'unavailable',
          retrievalServices: 'unavailable',
          aiAgents: 'unavailable',
          verificationEngine: 'unavailable',
        },
      });
    }
    return dashboardApi.getOverview();
  },
};
