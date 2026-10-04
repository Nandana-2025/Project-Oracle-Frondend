/* ──────────────────────────────────────────────────────────────────────────────
 *  Settings Domain Types for Project Oracle
 *
 *  These types define the user-facing settings model. All settings control
 *  PRESENTATION only — they must NOT alter Oracle's underlying reasoning.
 * ────────────────────────────────────────────────────────────────────────────── */

export type ThemeMode = 'light' | 'dark' | 'system';
export type InterfaceDensity = 'comfortable' | 'compact';
export type DisplayMode = 'standard' | 'detailed';
export type EvidenceDisplayMode = 'compact' | 'detailed';

/* ── Analysis presentation preferences ── */
export interface AnalysisPreferences {
  evidenceDisplay: DisplayMode;
  recommendationStyle: DisplayMode;
  showAgentFindings: boolean;
  showSupportingFactors: boolean;
  showConstraints: boolean;
  showAlternatives: boolean;
  showGraphContext: boolean;
}

/* ── Evidence & verification display preferences ── */
export interface EvidencePreferences {
  displayMode: EvidenceDisplayMode;
  showSourceDocuments: boolean;
  showPageNumbers: boolean;
  showEvidenceExcerpts: boolean;
  showSourceTrace: boolean;
  showGraphRelationships: boolean;
  showVerificationStatus: boolean;
  enableSourceTraceNavigation: boolean;
}

/* ── Notification preferences ── */
export interface NotificationPreferences {
  analysisCompleted: boolean;
  analysisRequiresReview: boolean;
  conflictingEvidence: boolean;
  documentProcessingCompleted: boolean;
  documentProcessingFailed: boolean;
  knowledgeBaseUpdates: boolean;
  deliveryInApp: boolean;
  deliveryEmail: boolean;
}

/* ── Combined user settings model ── */
export interface UserSettings {
  theme: ThemeMode;
  density: InterfaceDensity;
  reduceMotion: boolean;
  analysis: AnalysisPreferences;
  evidence: EvidencePreferences;
  notifications: NotificationPreferences;
}

/* ── System status (from GET /api/system/status) ── */
export type ServiceHealth = 'operational' | 'degraded' | 'unavailable';

export interface OracleSystemStatus {
  version: string;
  environment: 'development' | 'staging' | 'production';
  overallStatus: ServiceHealth;
  backend: ServiceHealth;
  knowledgeBase: ServiceHealth;
}

/* ── Session / Security ── */
export interface SessionInfo {
  lastLogin: string;
  sessionStatus: 'active' | 'expired';
  ipAddress?: string;
}
