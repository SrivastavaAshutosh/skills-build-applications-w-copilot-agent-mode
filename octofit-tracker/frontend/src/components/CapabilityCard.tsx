import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Props = {
  title: string;
  description: string;
  endpoint: string;
  dataKey: string;
  emptyMessage: string;
};

function displayValue(value: unknown): string {
  if (Array.isArray(value)) return value.map(displayValue).join(', ');
  if (value !== null && typeof value === 'object') return JSON.stringify(value);
  return value == null ? '' : String(value);
}

export function CapabilityCard({ title, description, endpoint, dataKey, emptyMessage }: Props) {
  const [records, setRecords] = useState<Record<string, unknown>[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getJson<Record<string, unknown>>(endpoint)
      .then((response) => {
        const data = response[dataKey];
        if (!Array.isArray(data)) throw new Error('The server returned an invalid response.');
        if (active) setRecords(data as Record<string, unknown>[]);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : 'An unexpected error occurred.');
      });

    return () => {
      active = false;
    };
  }, [dataKey, endpoint]);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">{title}</h2>
        <p>{description}</p>
        {records === null && error === null && <p role="status">Loading {title.toLowerCase()}...</p>}
        {error !== null && <p role="alert">Unable to load {title.toLowerCase()}: {error}</p>}
        {records !== null && records.length === 0 && <p>{emptyMessage}</p>}
        {records !== null && records.length > 0 && (
          <ul>
            {records.map((record, index) => (
              <li key={String(record._id ?? index)}>
                {Object.entries(record)
                  .filter(([, value]) => value != null)
                  .map(([key, value]) => `${key}: ${displayValue(value)}`)
                  .join(' · ')}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
