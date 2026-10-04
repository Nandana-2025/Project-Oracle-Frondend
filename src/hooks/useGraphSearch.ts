import { useCallback, useRef, useState } from 'react';
import { graphApi } from '../services/api/graphApi';
import type { GraphSearchResult } from '../types/graph';

/** Debounced graph search hook. */
export function useGraphSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GraphSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const search = useCallback((q: string) => {
    setQuery(q);
    if (timerRef.current) clearTimeout(timerRef.current);
    if (!q.trim()) {
      setResults([]);
      setIsSearching(false);
      return;
    }
    setIsSearching(true);
    timerRef.current = setTimeout(async () => {
      try {
        const hits = await graphApi.search(q.trim());
        setResults(hits);
      } catch {
        setResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 250);
  }, []);

  const clear = useCallback(() => {
    setQuery('');
    setResults([]);
    setIsSearching(false);
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  return { query, results, isSearching, search, clear };
}
