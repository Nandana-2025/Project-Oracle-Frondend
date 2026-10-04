/* ──────────────────────────────────────────────────────────────────────────────
 *  Graph Domain Types for Project Oracle
 *
 *  These types model the Knowledge Graph as returned by the FastAPI backend.
 *  The backend itself queries Neo4j, but the frontend never connects directly.
 *
 *  Architecture:
 *    React → graphApi.ts → FastAPI → Neo4j
 *
 *  All types here match the expected API response shapes so that switching
 *  from mock data to real endpoints requires zero UI changes.
 * ────────────────────────────────────────────────────────────────────────────── */

// ── Entity type ontology ────────────────────────────────────────────────────

export type GraphEntityType =
  | 'Location'
  | 'Flood Hazard'
  | 'Infrastructure'
  | 'Budget'
  | 'Policy'
  | 'Intervention'
  | 'Population'
  | 'Organization'
  | 'Document'
  | 'Claim';

export const GRAPH_ENTITY_TYPES: GraphEntityType[] = [
  'Location',
  'Flood Hazard',
  'Infrastructure',
  'Policy',
  'Budget',
  'Intervention',
  'Population',
  'Organization',
  'Document',
  'Claim',
];

// ── Relationship type ontology ──────────────────────────────────────────────

export type GraphRelationshipType =
  | 'AFFECTS'
  | 'LOCATED_IN'
  | 'HAS_RISK'
  | 'REQUIRES'
  | 'FUNDED_BY'
  | 'GOVERNED_BY'
  | 'MITIGATES'
  | 'SUPPORTED_BY'
  | 'MENTIONED_IN'
  | 'MAINTAINS'
  | 'REFERENCES'
  | 'CONTROLS';

export const GRAPH_RELATIONSHIP_TYPES: string[] = [
  'AFFECTS',
  'LOCATED_IN',
  'HAS_RISK',
  'REQUIRES',
  'FUNDED_BY',
  'GOVERNED_BY',
  'MITIGATES',
  'SUPPORTED_BY',
  'MENTIONED_IN',
];

// ── Core graph primitives ───────────────────────────────────────────────────

export interface GraphEntity {
  id: string;
  label: string;
  type: string;
  description?: string;
  properties?: Record<string, string | number | boolean>;
}

export interface GraphRelationship {
  id: string;
  source: string;
  target: string;
  type: string;
  properties?: Record<string, string | number | boolean>;
}

// ── Graph overview (from GET /api/graph or GET /api/graph/entity/:id/neighbors) ─

export interface GraphOverview {
  entities: GraphEntity[];
  relationships: GraphRelationship[];
}

// ── Entity detail (from GET /api/graph/entity/:id) ──────────────────────────

export interface GraphEntityRelationship {
  relationshipId: string;
  type: string;
  direction: 'outgoing' | 'incoming';
  entityId: string;
  entityLabel: string;
  entityType: string;
}

export interface GraphEvidence {
  id: string;
  claim: string;
  documentId: string;
  documentTitle: string;
  page?: number;
  verification?: 'verified' | 'partially_verified' | 'unverified';
}

export interface GraphSourceDocument {
  id: string;
  title: string;
  pages?: number[];
  type?: string;
}

export interface GraphAnalysisUsage {
  id: string;
  title: string;
  status: string;
  evidenceReferences: number;
}

export interface GraphEntityDetails {
  id: string;
  name: string;
  type: string;
  description?: string;
  properties?: Record<string, string | number | boolean>;
  relationships?: GraphEntityRelationship[];
  evidence?: GraphEvidence[];
  sourceDocuments?: GraphSourceDocument[];
  analyses?: GraphAnalysisUsage[];
}

// ── Relationship detail (from GET /api/graph/relationship/:id) ──────────────

export interface GraphRelationshipEvidence {
  documentId: string;
  documentTitle: string;
  page?: number;
}

export interface GraphRelationshipDetails {
  id: string;
  type: string;
  sourceEntity: { id: string; label: string; type: string };
  targetEntity: { id: string; label: string; type: string };
  evidence?: GraphRelationshipEvidence[];
  properties?: Record<string, string | number | boolean>;
}

// ── Graph summary (from GET /api/graph/summary) ─────────────────────────────

export interface GraphSummary {
  entities: number;
  relationships: number;
  documents: number;
  entityTypes: number;
  relationshipTypes: number;
}

// ── Search (from GET /api/graph/search?q=...) ───────────────────────────────

export interface GraphSearchResult {
  id: string;
  label: string;
  type: string;
  description?: string;
  matchField: string;
}

// ── Path (from GET /api/graph/path) ─────────────────────────────────────────

export interface GraphPathStep {
  entity: { id: string; label: string; type: string };
  relationship?: { id: string; type: string; direction: 'outgoing' | 'incoming' };
}

export interface GraphPath {
  steps: GraphPathStep[];
  totalHops: number;
}

// ── Filter state ────────────────────────────────────────────────────────────

export interface GraphFilterState {
  entityTypes: Set<string>;
  relationshipTypes: Set<string>;
}
