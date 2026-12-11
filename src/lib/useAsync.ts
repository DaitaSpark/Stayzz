import { useCallback, useEffect, useRef, useState, type DependencyList } from 'react';
import { getVersion, subscribe } from '@/data/repo';
import { useSyncExternalStore } from 'react';

export interface AsyncState<T> {
  data: T | undefined;
  loading: boolean;
  error: Error | undefined;
  reload: () => void;
}

/** Current repo data version; changes after any write so screens can re-fetch. */
export function useRepoVersion(): number {
  return useSyncExternalStore(subscribe, getVersion);
}

/**
 * Run an async repo call and track loading/error. Re-runs when deps change or the repo
 * reports a write. Keeps previous data while refreshing so the UI doesn't flash skeletons.
 */
export function useRepo<T>(fn: () => Promise<T>, deps: DependencyList): AsyncState<T> {
  const version = useRepoVersion();
  const [data, setData] = useState<T>();
  const [error, setError] = useState<Error>();
  const [loading, setLoading] = useState(true);
  const [nonce, setNonce] = useState(0);
  const fnRef = useRef(fn);
  fnRef.current = fn;
  const depsKey = JSON.stringify(deps);
  const lastKey = useRef<string | null>(null);

  useEffect(() => {
    let alive = true;
    if (lastKey.current !== depsKey) {
      setData(undefined);
      lastKey.current = depsKey;
    }
    setLoading(true);
    setError(undefined);
    fnRef.current()
      .then((d) => alive && setData(d))
      .catch((e: unknown) => alive && setError(e instanceof Error ? e : new Error(String(e))))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [depsKey, version, nonce]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  return { data, loading: loading && data === undefined, error, reload };
}
