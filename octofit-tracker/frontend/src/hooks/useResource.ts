import { useCallback, useEffect, useRef, useState } from 'react';

export type Resource<T> =
  | { status: 'loading' }
  | { status: 'error'; error: unknown }
  | { status: 'success'; data: T };

export function useResource<T>(load: () => Promise<T>, deps: readonly unknown[] = []) {
  const [state, setState] = useState<Resource<T>>({ status: 'loading' });
  const [version, setVersion] = useState(0);
  const keepData = useRef(false);

  useEffect(() => {
    let active = true;
    // Reloads keep showing the current data instead of flashing a loading state.
    const silent = keepData.current;
    keepData.current = false;
    setState((previous) => (silent && previous.status === 'success' ? previous : { status: 'loading' }));
    load().then(
      (data) => { if (active) setState({ status: 'success', data }); },
      (error: unknown) => { if (active) setState({ status: 'error', error }); },
    );
    return () => { active = false; };
  }, [...deps, version]);

  const reload = useCallback(() => {
    keepData.current = true;
    setVersion((value) => value + 1);
  }, []);
  return { resource: state, reload };
}

// Optional lookups (names for ids, select options) degrade to an empty list instead of raising errors.
export function dataOrEmpty<T>(resource: Resource<T[]>): T[] {
  return resource.status === 'success' ? resource.data : [];
}
