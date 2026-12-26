import { useCallback, useEffect, useState } from 'react';

export type Resource<T> =
  | { status: 'loading' }
  | { status: 'error'; error: unknown }
  | { status: 'success'; data: T };

export function useResource<T>(load: () => Promise<T>, deps: readonly unknown[] = []) {
  const [state, setState] = useState<Resource<T>>({ status: 'loading' });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    setState({ status: 'loading' });
    load().then(
      (data) => { if (active) setState({ status: 'success', data }); },
      (error: unknown) => { if (active) setState({ status: 'error', error }); },
    );
    return () => { active = false; };
  }, [...deps, version]);

  const reload = useCallback(() => setVersion((value) => value + 1), []);
  return { resource: state, reload };
}

// Optional lookups (names for ids, select options) degrade to an empty list instead of raising errors.
export function dataOrEmpty<T>(resource: Resource<T[]>): T[] {
  return resource.status === 'success' ? resource.data : [];
}
