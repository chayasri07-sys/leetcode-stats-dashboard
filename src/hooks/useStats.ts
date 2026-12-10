import { useCallback, useEffect, useRef, useState } from 'react';
import { loadStats, type LoadResult } from '../api/client';

const COOLDOWN_MS = 10_000; // protects LeetCode from repeated refresh clicks

interface State {
  status: 'loading' | 'success' | 'error';
  result: LoadResult | null;
  error: string | null;
  refreshing: boolean;
  coolingDown: boolean;
}

export function useStats() {
  const [state, setState] = useState<State>({
    status: 'loading', result: null, error: null, refreshing: false, coolingDown: false,
  });
  const timer = useRef<number>();

  const load = useCallback(async () => {
    setState((s) => ({ ...s, refreshing: true, error: null, status: s.result ? s.status : 'loading' }));
    try {
      const result = await loadStats();
      setState({ status: 'success', result, error: null, refreshing: false, coolingDown: true });
    } catch (e) {
      const error = e instanceof Error ? e.message : 'Something went wrong.';
      setState((s) => ({ ...s, status: s.result ? 'success' : 'error', error, refreshing: false, coolingDown: true }));
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState((s) => ({ ...s, coolingDown: false })), COOLDOWN_MS);
  }, []);

  useEffect(() => {
    void load();
    return () => window.clearTimeout(timer.current);
  }, [load]);

  return { ...state, refresh: load };
}
