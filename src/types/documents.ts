export type DocumentCategory = 'Risk' | 'Infrastructure' | 'Budget' | 'Policy' | 'Mitigation' | 'Other';
export type DocumentStatus = 'uploaded' | 'processing' | 'partially_processed' | 'indexed' | 'verified' | 'failed';
export type ExtractionMethod = 'pdf_text' | 'ocr' | 'other';
export type ProcessingStageStatus = 'completed' | 'current' | 'pending' | 'failed' | 'skipped';

export const documentCategories: DocumentCategory[] = [
  'Risk',
  'Infrastructure',
  'Budget',
  'Policy',
  'Mitigation',
  'Other',
];

export interface PipelineStageInfo {
  name: string;
  label: string;
  status: ProcessingStageStatus;
  error?: string;
  timestamp?: string;
}

export interface DocumentFailureDetails {
  failedStage: string;
  failedStageName: string;
  errorCode: string;
  reason: string;
  message: string;
  retryable: boolean;
  userActions: string[];
  suggestedFix?: string;
}

export interface ProcessingPipelineStages {
  ocr: ProcessingStageStatus;
  chunking: ProcessingStageStatus;
  entityExtraction: ProcessingStageStatus;
  graphConstruction: ProcessingStageStatus;
  vectorIndexing: ProcessingStageStatus;
}

export interface DocumentChunk {
  id: string;
  page: number;
  chunkIndex: number;
  content: string;
  tokenCount: number;
  extractedEntities: string[];
  relevanceScore?: number;
}

export interface OracleDocument {
  id: string;
  title: string;
  type: string;
  category: DocumentCategory;
  source: string;
  year: number;
  pages: number;
  status: DocumentStatus;
  indexed?: boolean;
  fileUrl?: string;
  fileName?: string;
  fileSize?: string;
  uploadedAt?: string;
  department?: string;
  summary?: string;
  chunksCount?: number;
  entitiesCount?: number;
  relationshipsCount?: number;
  tags?: string[];
  failureDetails?: DocumentFailureDetails;
  stages?: PipelineStageInfo[];
  processingStages?: ProcessingPipelineStages;
  processing?: Record<string, ProcessingStageStatus>;
}

export interface DocumentMetadataUpdate {
  title: string;
  type: string;
  category: DocumentCategory;
  source: string;
  year: number;
  department?: string;
  tags?: string[];
  summary?: string;
}

export interface DocumentPageContent {
  page: number;
  text: string;
  extractionMethod: ExtractionMethod;
  contentType?: string;
  chunks?: DocumentChunk[];
}

export interface DocumentEntity {
  id: string;
  name: string;
  type: string;
  pages: number[];
  confidence?: number;
  category?: 'Location' | 'Infrastructure' | 'Risk' | 'Policy' | 'Agency' | 'Budget' | 'Metric';
}

export interface DocumentRelationship {
  sourceEntity: string;
  relationship: string;
  targetEntity: string;
  page: number;
}

export interface DocumentAnalysisUsage {
  id: string;
  title: string;
  status: 'verified' | 'partially_verified' | 'conflicting_evidence' | 'insufficient_evidence';
  evidenceReferences: number;
}

export interface DocumentTrace {
  document?: string;
  evidence?: Array<{ label: string; page?: number; text?: string }>;
  claims?: Array<{ label: string; evidenceId?: string }>;
  entities?: Array<{ label: string; entityId?: string }>;
  analyses?: Array<{ label: string; analysisId?: string }>;
}

export interface DocumentListResponse {
  documents: OracleDocument[];
}

export interface DocumentPageResponse {
  pages: DocumentPageContent[];
}

export interface DocumentProcessingStatusResponse {
  documentId: string;
  status: DocumentStatus;
  failedStage?: string;
  errorCode?: string;
  message?: string;
  retryable?: boolean;
  failureDetails?: DocumentFailureDetails;
  stages?: PipelineStageInfo[];
  processing?: Record<string, ProcessingStageStatus>;
  processingStages?: ProcessingPipelineStages;
}

export interface DocumentEntitiesResponse {
  entities: DocumentEntity[];
}

export interface DocumentRelationshipsResponse {
  relationships: DocumentRelationship[];
}

export interface DocumentChunksResponse {
  chunks: DocumentChunk[];
}

export interface DocumentAnalysesResponse {
  analyses: DocumentAnalysisUsage[];
}

export interface DocumentTraceResponse {
  trace: DocumentTrace;
}
