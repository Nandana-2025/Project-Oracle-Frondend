import apiClient from './client';
import { authService } from '../auth';
import type {
  GraphRelationship,
  GraphOverview,
  GraphSummary,
  GraphSearchResult,
  GraphEntityDetails,
  GraphRelationshipDetails,
  GraphPath,
} from '../../types/graph';
import {
  mockGraphEntities,
  mockGraphRelationships,
  getMockEntityDetails,
  getMockRelationshipDetails,
  mockGraphSearch,
} from '../../data/mock/graphData';

/* ──────────────────────────────────────────────────────────────────────────────
 *  Graph API Service
 *
 *  Architecture:  React → graphApi → FastAPI → Neo4j
 *
 *  When VITE_USE_MOCK_DATA=true (default), all methods return mock data.
 *  When false, they hit the FastAPI backend at /api/graph/*.
 * ────────────────────────────────────────────────────────────────────────────── */

const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA !== 'false';

function useMock(): boolean {
  return USE_MOCK_DATA || authService.isMockAuthEnabled();
}

async function delay(ms = 300): Promise<void> {
  if (useMock()) await new Promise((r) => setTimeout(r, ms));
}

/** Get neighbors for a specific entity (1-hop, 2-hop, 3-hop). */
function getNeighborhood(entityId: string, hops: number): GraphOverview {
  const visitedIds = new Set<string>();
  const frontier = new Set<string>([entityId]);

  for (let hop = 0; hop < hops; hop++) {
    const nextFrontier = new Set<string>();
    for (const id of frontier) {
      visitedIds.add(id);
      for (const rel of mockGraphRelationships) {
        if (rel.source === id && !visitedIds.has(rel.target)) nextFrontier.add(rel.target);
        if (rel.target === id && !visitedIds.has(rel.source)) nextFrontier.add(rel.source);
      }
    }
    for (const id of nextFrontier) frontier.add(id);
  }
  for (const id of frontier) visitedIds.add(id);

  const entities = mockGraphEntities.filter((e) => visitedIds.has(e.id));
  const entityIds = new Set(entities.map((e) => e.id));
  const relationships = mockGraphRelationships.filter(
    (r) => entityIds.has(r.source) && entityIds.has(r.target),
  );
  return { entities, relationships };
}

/** Build a default representative graph (a few connected entities). */
function getDefaultGraph(): GraphOverview {
  // Start from Central River Corridor and show 1-hop neighborhood
  return getNeighborhood('ENT-001', 1);
}

// ── Exported API ────────────────────────────────────────────────────────────

export const graphApi = {
  /** GET /api/graph — default graph or full overview */
  async getGraph(): Promise<GraphOverview> {
    if (useMock()) {
      await delay(400);
      return getDefaultGraph();
    }
    const { data } = await apiClient.get<GraphOverview>('/api/graph');
    return data;
  },

  /** GET /api/graph/summary */
  async getSummary(): Promise<GraphSummary> {
    if (useMock()) {
      await delay(200);
      const entityTypes = new Set(mockGraphEntities.map((e) => e.type));
      const relTypes = new Set(mockGraphRelationships.map((r) => r.type));
      const docEntities = mockGraphEntities.filter((e) => e.type === 'Document');
      return {
        entities: mockGraphEntities.length,
        relationships: mockGraphRelationships.length,
        documents: docEntities.length,
        entityTypes: entityTypes.size,
        relationshipTypes: relTypes.size,
      };
    }
    const { data } = await apiClient.get<GraphSummary>('/api/graph/summary');
    return data;
  },

  /** GET /api/graph/search?q={query} */
  async search(query: string): Promise<GraphSearchResult[]> {
    if (useMock()) {
      await delay(150);
      return mockGraphSearch(query);
    }
    const { data } = await apiClient.get<GraphSearchResult[]>('/api/graph/search', {
      params: { q: query },
    });
    return data;
  },

  /** GET /api/graph/entity/{entityId} */
  async getEntity(entityId: string): Promise<GraphEntityDetails> {
    if (useMock()) {
      await delay(250);
      const details = getMockEntityDetails(entityId);
      if (!details) throw new Error(`Entity ${entityId} was not found.`);
      return details;
    }
    const { data } = await apiClient.get<GraphEntityDetails>(`/api/graph/entity/${entityId}`);
    return data;
  },

  /** GET /api/graph/entity/{entityId}/neighbors?hops={hops} */
  async getNeighbors(entityId: string, hops = 1): Promise<GraphOverview> {
    if (useMock()) {
      await delay(350);
      return getNeighborhood(entityId, hops);
    }
    const { data } = await apiClient.get<GraphOverview>(
      `/api/graph/entity/${entityId}/neighbors`,
      { params: { hops } },
    );
    return data;
  },

  /** GET /api/graph/relationship/{relationshipId} */
  async getRelationship(relationshipId: string): Promise<GraphRelationshipDetails> {
    if (useMock()) {
      await delay(200);
      const details = getMockRelationshipDetails(relationshipId);
      if (!details) throw new Error(`Relationship ${relationshipId} was not found.`);
      return details;
    }
    const { data } = await apiClient.get<GraphRelationshipDetails>(
      `/api/graph/relationship/${relationshipId}`,
    );
    return data;
  },

  /** GET /api/graph/path?start={startId}&end={endId} */
  async getPath(startId: string, endId: string): Promise<GraphPath> {
    if (useMock()) {
      await delay(400);
      // BFS shortest path on mock data
      const parent = new Map<string, { from: string; rel: GraphRelationship }>();
      const visited = new Set<string>([startId]);
      const queue = [startId];
      let found = false;
      while (queue.length > 0 && !found) {
        const current = queue.shift()!;
        for (const rel of mockGraphRelationships) {
          let nextId: string | null = null;
          if (rel.source === current && !visited.has(rel.target)) nextId = rel.target;
          if (rel.target === current && !visited.has(rel.source)) nextId = rel.source;
          if (nextId) {
            visited.add(nextId);
            parent.set(nextId, { from: current, rel });
            queue.push(nextId);
            if (nextId === endId) { found = true; break; }
          }
        }
      }
      if (!found) throw new Error('No path found between the selected entities.');

      const steps: GraphPath['steps'] = [];
      let cur = endId;
      while (cur !== startId) {
        const p = parent.get(cur)!;
        const entity = mockGraphEntities.find((e) => e.id === cur)!;
        steps.unshift({
          entity: { id: entity.id, label: entity.label, type: entity.type },
          relationship: {
            id: p.rel.id,
            type: p.rel.type,
            direction: p.rel.source === p.from ? 'outgoing' : 'incoming',
          },
        });
        cur = p.from;
      }
      const startEntity = mockGraphEntities.find((e) => e.id === startId)!;
      steps.unshift({ entity: { id: startEntity.id, label: startEntity.label, type: startEntity.type } });

      return { steps, totalHops: steps.length - 1 };
    }
    const { data } = await apiClient.get<GraphPath>('/api/graph/path', {
      params: { start: startId, end: endId },
    });
    return data;
  },

  /** GET /api/graph/filters — available filter options */
  async getFilters(): Promise<{ entityTypes: string[]; relationshipTypes: string[] }> {
    if (useMock()) {
      await delay(100);
      const entityTypes = [...new Set(mockGraphEntities.map((e) => e.type))].sort();
      const relationshipTypes = [...new Set(mockGraphRelationships.map((r) => r.type))].sort();
      return { entityTypes, relationshipTypes };
    }
    const { data } = await apiClient.get<{ entityTypes: string[]; relationshipTypes: string[] }>(
      '/api/graph/filters',
    );
    return data;
  },
};

export type { GraphOverview };
