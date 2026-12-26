import type { ReactNode } from 'react';
import { describeError } from '../api/client.js';
import type { Resource } from '../hooks/useResource.js';

type Props<T> = {
  resource: Resource<T[]>;
  label: string;
  emptyMessage: string;
  onRetry: () => void;
  children: (items: T[]) => ReactNode;
};

export function AsyncContent<T>({ resource, label, emptyMessage, onRetry, children }: Props<T>) {
  if (resource.status === 'loading') return <p role="status">Loading {label}…</p>;
  if (resource.status === 'error') {
    return (
      <>
        <p role="alert" className="text-danger">Unable to load {label}: {describeError(resource.error)}</p>
        <button type="button" className="btn btn-outline-secondary btn-sm" onClick={onRetry}>Try again</button>
      </>
    );
  }
  if (resource.data.length === 0) return <p>{emptyMessage}</p>;
  return <>{children(resource.data)}</>;
}
