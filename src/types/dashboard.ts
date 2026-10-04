export type VerificationStatus =
  | 'verified'
  | 'partially_verified'
  | 'conflicting_evidence'
  | 'insufficient_evidence';

export interface DashboardMetric {
  title: string;
  value: number;
  trend?: string;
  trendLabel?: string;
}

export interface RecentAnalysis {
  id: string;
  question: string;
  date: string;
  status: VerificationStatus;
  evidenceCount: number;
}

export interface DashboardActivity {
  id: string;
  label: string;
  detail: string;
  occurredAt: string;
}

export interface KnowledgeBaseSummary {
  documentsProcessed: number;
  documentsTotal: number;
  evidenceVerified: number;
  evidenceTotal: number;
  graphEntities: number;
  graphRelationships: number;
  lastSync: string;
}

export type ServiceState = 'operational' | 'degraded' | 'unavailable' | 'processing';

export interface SystemStatus {
  documentProcessing: ServiceState;
  knowledgeGraph: ServiceState;
  retrievalServices: ServiceState;
  aiAgents: ServiceState;
  verificationEngine: ServiceState;
}

export interface DashboardOverview {
  metrics: {
    documentsIndexed: number;
    graphEntities: number;
    evidenceSources: number;
    recentAnalyses: number;
  };
  recentAnalyses: RecentAnalysis[];
  recentActivity?: DashboardActivity[];
  knowledgeBase: KnowledgeBaseSummary;
  systemStatus: SystemStatus;
  floodRisk?: {
    mapImageUrl: string;
    description?: string;
  };
}
