import { useCallback, useEffect, useState } from 'react';
import { graphApi } from '../services/api/graphApi';
import type { GraphOverview, GraphSummary } from '../types/graph';

/** Loads the default graph overview and summary stats. */
export function useGraph() {
  const [data, setData] = useState<GraphOverview | null>(null);
  const [summary, setSummary] = useState<GraphSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [graph, stats] = await Promise.all([graphApi.getGraph(), graphApi.getSummary()]);
      setData(graph);
      setSummary(stats);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to load graph data.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([graphApi.getGraph(), graphApi.getSummary()])
      .then(([graph, stats]) => {
        if (active) { setData(graph); setSummary(stats); }
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Unable to load graph data.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => { active = false; };
  }, []);

  /** Load a specific entity's neighborhood and merge into graph. */
  const loadNeighborhood = useCallback(async (entityId: string, hops = 1) => {
    try {
      const neighborhood = await graphApi.getNeighbors(entityId, hops);
      setData((prev) => {
        if (!prev) return neighborhood;
        const existingIds = new Set(prev.entities.map((e) => e.id));
        const existingRelIds = new Set(prev.relationships.map((r) => r.id));
        return {
          entities: [
            ...prev.entities,
            ...neighborhood.entities.filter((e) => !existingIds.has(e.id)),
          ],
          relationships: [
            ...prev.relationships,
            ...neighborhood.relationships.filter((r) => !existingRelIds.has(r.id)),
          ],
        };
      });
    } catch {
      // Neighborhood load failure is non-critical; existing graph remains
    }
  }, []);

  return { data, summary, isLoading, error, reload, loadNeighborhood, setData };
}
