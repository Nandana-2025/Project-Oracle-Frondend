import { useCallback, useState } from 'react';
import { graphApi } from '../services/api/graphApi';
import type { GraphEntityDetails, GraphRelationshipDetails } from '../types/graph';

/** Loads detailed information for a selected entity or relationship. */
export function useGraphEntity() {
  const [entityDetails, setEntityDetails] = useState<GraphEntityDetails | null>(null);
  const [relationshipDetails, setRelationshipDetails] = useState<GraphRelationshipDetails | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadEntity = useCallback(async (entityId: string) => {
    setIsLoading(true);
    setError(null);
    setRelationshipDetails(null);
    try {
      const details = await graphApi.getEntity(entityId);
      setEntityDetails(details);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to load entity details.');
      setEntityDetails(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadRelationship = useCallback(async (relationshipId: string) => {
    setIsLoading(true);
    setError(null);
    setEntityDetails(null);
    try {
      const details = await graphApi.getRelationship(relationshipId);
      setRelationshipDetails(details);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to load relationship details.');
      setRelationshipDetails(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearSelection = useCallback(() => {
    setEntityDetails(null);
    setRelationshipDetails(null);
    setError(null);
  }, []);

  return { entityDetails, relationshipDetails, isLoading, error, loadEntity, loadRelationship, clearSelection };
}
