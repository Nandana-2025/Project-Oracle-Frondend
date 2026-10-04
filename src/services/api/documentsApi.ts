import type {
  DocumentAnalysesResponse,
  DocumentChunksResponse,
  DocumentEntitiesResponse,
  DocumentListResponse,
  DocumentMetadataUpdate,
  DocumentPageContent,
  DocumentPageResponse,
  DocumentProcessingStatusResponse,
  DocumentRelationshipsResponse,
  DocumentTraceResponse,
  OracleDocument,
} from '../../types/documents';
import { mockDocumentAnalysisUsage } from '../../data/mock/analysisUsage';
import { mockDocumentContent } from '../../data/mock/documentContent';
import { mockDocuments } from '../../data/mock/documents';
import { mockDocumentEntities } from '../../data/mock/entities';
import { mockDocumentRelationships } from '../../data/mock/relationships';
import apiClient from './client';

const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA !== 'false';

// Stateful mock storage so uploads, edits, and deletions work in frontend testing mode
let inMemoryDocuments: OracleDocument[] = [...mockDocuments];

function getStoredMockDocuments(): OracleDocument[] {
  try {
    const stored = localStorage.getItem('oracle_mock_documents');
    if (stored) {
      inMemoryDocuments = JSON.parse(stored);
    }
  } catch {
    // fallback to inMemoryDocuments
  }
  return inMemoryDocuments;
}

function saveStoredMockDocuments(docs: OracleDocument[]): void {
  inMemoryDocuments = docs;
  try {
    localStorage.setItem('oracle_mock_documents', JSON.stringify(docs));
  } catch {
    // storage failed, keep in-memory
  }
}

function findMockDocument(id: string): OracleDocument {
  const docs = getStoredMockDocuments();
  const document = docs.find((item) => item.id === id);
  if (!document) throw new Error(`Document ${id} was not found in the library.`);
  return document;
}

export const documentsApi = {
  isMockDataEnabled: () => USE_MOCK_DATA,

  async list(): Promise<DocumentListResponse> {
    if (USE_MOCK_DATA) {
      return { documents: getStoredMockDocuments() };
    }
    const { data } = await apiClient.get<DocumentListResponse>('/documents');
    return data;
  },

  async get(id: string): Promise<OracleDocument> {
    if (USE_MOCK_DATA) return findMockDocument(id);
    const { data } = await apiClient.get<OracleDocument>(`/documents/${encodeURIComponent(id)}`);
    return data;
  },

  async getPage(id: string, page: number): Promise<DocumentPageContent | undefined> {
    if (USE_MOCK_DATA) return mockDocumentContent[id]?.find((item) => item.page === page);
    const { data } = await apiClient.get<DocumentPageResponse>(`/documents/${encodeURIComponent(id)}/pages/${page}`);
    return data.pages.find((item) => item.page === page) ?? data.pages[0];
  },

  async getContent(id: string): Promise<DocumentPageResponse> {
    if (USE_MOCK_DATA) {
      const content = mockDocumentContent[id];
      if (content) return { pages: content };
      const doc = findMockDocument(id);
      return {
        pages: [
          {
            page: 1,
            extractionMethod: 'pdf_text',
            contentType: 'Extracted Document Text',
            text: `${doc.title.toUpperCase()}\n\nDepartment: ${doc.department ?? doc.source}\nCategory: ${doc.category}\n\nSummary:\n${doc.summary ?? 'Document processed into Knowledge Graph and vector indices for Project Oracle hybrid retrieval.'}`,
          },
        ],
      };
    }
    const { data } = await apiClient.get<DocumentPageResponse>(`/documents/${encodeURIComponent(id)}/content`);
    return data;
  },

  async getChunks(id: string): Promise<DocumentChunksResponse> {
    if (USE_MOCK_DATA) {
      const pages = mockDocumentContent[id] ?? [];
      const chunks = pages.flatMap((page) => page.chunks ?? []);
      if (chunks.length > 0) return { chunks };
      const doc = findMockDocument(id);
      return {
        chunks: [
          {
            id: `chunk-${doc.id.toLowerCase()}-01`,
            page: 1,
            chunkIndex: 1,
            tokenCount: 128,
            content: doc.summary ?? `${doc.title} - Document verified and structured into Oracle knowledge graph with semantic relation extraction.`,
            extractedEntities: doc.tags ?? [doc.category, doc.source],
            relevanceScore: 0.95,
          },
        ],
      };
    }
    const { data } = await apiClient.get<DocumentChunksResponse>(`/documents/${encodeURIComponent(id)}/chunks`);
    return data;
  },

  async getStatus(id: string): Promise<DocumentProcessingStatusResponse> {
    if (USE_MOCK_DATA) {
      const doc = findMockDocument(id);
      return {
        documentId: doc.id,
        status: doc.status,
        failedStage: doc.failureDetails?.failedStage,
        errorCode: doc.failureDetails?.errorCode,
        message: doc.failureDetails?.message,
        retryable: doc.failureDetails?.retryable ?? true,
        failureDetails: doc.failureDetails,
        stages: doc.stages,
        processing: doc.processing,
        processingStages: doc.processingStages,
      };
    }
    const { data } = await apiClient.get<DocumentProcessingStatusResponse>(`/documents/${encodeURIComponent(id)}/status`);
    return data;
  },

  async getEntities(id: string): Promise<DocumentEntitiesResponse> {
    if (USE_MOCK_DATA) {
      const entities = mockDocumentEntities[id];
      if (entities) return { entities };
      const doc = findMockDocument(id);
      return {
        entities: (doc.tags ?? []).map((tag, idx) => ({
          id: `ent-${doc.id}-${idx}`,
          name: tag,
          type: doc.category,
          category: doc.category === 'Risk' ? 'Risk' : doc.category === 'Infrastructure' ? 'Infrastructure' : 'Location',
          pages: [1],
          confidence: 90 + (idx % 8),
        })),
      };
    }
    const { data } = await apiClient.get<DocumentEntitiesResponse>(`/documents/${encodeURIComponent(id)}/entities`);
    return data;
  },

  async getRelationships(id: string): Promise<DocumentRelationshipsResponse> {
    if (USE_MOCK_DATA) return { relationships: mockDocumentRelationships[id] ?? [] };
    const { data } = await apiClient.get<DocumentRelationshipsResponse>(`/documents/${encodeURIComponent(id)}/relationships`);
    return data;
  },

  async getAnalyses(id: string): Promise<DocumentAnalysesResponse> {
    if (USE_MOCK_DATA) return { analyses: mockDocumentAnalysisUsage[id] ?? [] };
    const { data } = await apiClient.get<DocumentAnalysesResponse>(`/documents/${encodeURIComponent(id)}/analyses`);
    return data;
  },

  async getTrace(id: string): Promise<DocumentTraceResponse> {
    if (USE_MOCK_DATA) return { trace: {} };
    const { data } = await apiClient.get<DocumentTraceResponse>(`/documents/${encodeURIComponent(id)}/trace`);
    return data;
  },

  async download(id: string): Promise<Blob> {
    if (USE_MOCK_DATA) {
      const doc = findMockDocument(id);
      const content = `Project Oracle Knowledge Document\nTitle: ${doc.title}\nCategory: ${doc.category}\nSource: ${doc.source}\nYear: ${doc.year}\nSummary: ${doc.summary ?? ''}\n\nGenerated for Project Oracle Decision Support System.`;
      return new Blob([content], { type: 'text/plain' });
    }
    const { data } = await apiClient.get<Blob>(`/documents/${encodeURIComponent(id)}/download`, { responseType: 'blob' });
    return data;
  },

  async retry(id: string): Promise<OracleDocument> {
    if (USE_MOCK_DATA) {
      const docs = getStoredMockDocuments();
      const index = docs.findIndex((d) => d.id === id);
      if (index === -1) throw new Error(`Document ${id} not found.`);
      const current = docs[index];
      const updated: OracleDocument = {
        ...current,
        status: 'indexed',
        indexed: true,
        entitiesCount: current.entitiesCount || 142,
        chunksCount: current.chunksCount || 56,
        relationshipsCount: current.relationshipsCount || 28,
        failureDetails: undefined,
        stages: (current.stages || []).map((st) => ({ ...st, status: 'completed' as const, error: undefined })),
      };
      docs[index] = updated;
      saveStoredMockDocuments([...docs]);
      return updated;
    }
    const { data } = await apiClient.post<OracleDocument>(`/documents/${encodeURIComponent(id)}/retry`);
    return data;
  },

  async replace(id: string, file: File): Promise<OracleDocument> {
    if (USE_MOCK_DATA) {
      const docs = getStoredMockDocuments();
      const index = docs.findIndex((d) => d.id === id);
      if (index === -1) throw new Error(`Document ${id} not found.`);
      const current = docs[index];
      const updated: OracleDocument = {
        ...current,
        fileName: file.name,
        fileSize: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
        status: 'indexed',
        indexed: true,
        uploadedAt: 'Just now',
        failureDetails: undefined,
        stages: (current.stages || []).map((st) => ({ ...st, status: 'completed' as const, error: undefined })),
      };
      docs[index] = updated;
      saveStoredMockDocuments([...docs]);
      return updated;
    }
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await apiClient.post<OracleDocument>(`/documents/${encodeURIComponent(id)}/replace`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  async upload(file: File, metadata?: Partial<OracleDocument>): Promise<OracleDocument> {
    if (USE_MOCK_DATA) {
      const newId = `DOC-${String(inMemoryDocuments.length + 1).padStart(3, '0')}`;
      const newDoc: OracleDocument = {
        id: newId,
        title: metadata?.title || file.name.replace(/\.pdf$/i, '').replace(/[-_]/g, ' '),
        type: metadata?.type || 'Uploaded Document',
        category: metadata?.category || 'Risk',
        source: metadata?.source || 'Local Department Upload',
        department: metadata?.department || 'Municipal Administration',
        year: metadata?.year || new Date().getFullYear(),
        pages: metadata?.pages || Math.floor(Math.random() * 50) + 12,
        status: 'indexed',
        indexed: true,
        fileName: file.name,
        fileSize: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
        uploadedAt: 'Just now',
        summary: metadata?.summary || 'Newly ingested civic document parsed, chunked, and mapped to the Project Oracle Knowledge Graph.',
        chunksCount: Math.floor(Math.random() * 60) + 20,
        entitiesCount: Math.floor(Math.random() * 30) + 10,
        relationshipsCount: Math.floor(Math.random() * 40) + 15,
        tags: metadata?.tags || ['Uploaded', 'Processed', metadata?.category || 'Risk'],
        processingStages: {
          ocr: 'completed',
          chunking: 'completed',
          entityExtraction: 'completed',
          graphConstruction: 'completed',
          vectorIndexing: 'completed',
        },
      };
      const updated = [newDoc, ...inMemoryDocuments];
      saveStoredMockDocuments(updated);
      return newDoc;
    }
    const formData = new FormData();
    formData.append('file', file);
    if (metadata) {
      formData.append('metadata', JSON.stringify(metadata));
    }
    const { data } = await apiClient.post<OracleDocument>('/documents/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  async update(id: string, metadata: DocumentMetadataUpdate): Promise<OracleDocument> {
    if (USE_MOCK_DATA) {
      const docs = getStoredMockDocuments();
      const index = docs.findIndex((d) => d.id === id);
      if (index === -1) throw new Error(`Document ${id} not found.`);
      const updated: OracleDocument = {
        ...docs[index],
        ...metadata,
      };
      docs[index] = updated;
      saveStoredMockDocuments([...docs]);
      return updated;
    }
    const { data } = await apiClient.patch<OracleDocument>(`/documents/${encodeURIComponent(id)}`, metadata);
    return data;
  },

  async delete(id: string): Promise<void> {
    if (USE_MOCK_DATA) {
      const docs = getStoredMockDocuments().filter((d) => d.id !== id);
      saveStoredMockDocuments(docs);
      return;
    }
    await apiClient.delete(`/documents/${encodeURIComponent(id)}`);
  },
};
