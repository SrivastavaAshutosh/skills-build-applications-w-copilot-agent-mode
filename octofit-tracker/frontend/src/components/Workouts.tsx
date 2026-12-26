import { useState, type FormEvent } from 'react';
import { fetchUsers, getJson, listFrom } from '../api/client.js';
import type { WorkoutSuggestion } from '../api/types.js';
import { dataOrEmpty, useResource } from '../hooks/useResource.js';
import { AsyncContent } from './AsyncContent.js';
import { CapabilityCard } from './CapabilityCard.js';

const defaultEmail = 'mona@example.com';

export default function Workouts() {
  const [email, setEmail] = useState(defaultEmail);
  const [draft, setDraft] = useState(defaultEmail);
  const { resource, reload } = useResource(
    () => getJson<Record<string, unknown>>(`/api/workouts/suggestions/${encodeURIComponent(email)}`).then((body) => listFrom<WorkoutSuggestion>(body, 'suggestions')),
    [email],
  );
  const users = dataOrEmpty(useResource(fetchUsers).resource);

  function submit(event: FormEvent) {
    event.preventDefault();
    setEmail(draft.trim());
  }

  return (
    <CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns.">
      <form aria-label="Choose a player" className="row g-2 mb-3" onSubmit={submit}>
        <div className="col-md-6">
          <label htmlFor="workout-email" className="form-label">Player email</label>
          <input id="workout-email" className="form-control" type="email" required list="known-players" value={draft} onChange={(event) => setDraft(event.target.value)} />
          <datalist id="known-players">
            {users.map((user) => <option key={user._id} value={user.email} />)}
          </datalist>
        </div>
        <div className="col-md-3 d-flex align-items-end">
          <button type="submit" className="btn btn-primary">Show suggestions</button>
        </div>
      </form>
      <AsyncContent resource={resource} label="workout suggestions" emptyMessage={`No workout suggestions for ${email}.`} onRetry={reload}>
        {(suggestions) => (
          <ul className="list-unstyled row g-3">
            {suggestions.map((suggestion, index) => (
              <li key={suggestion._id ?? index} className="col-md-6">
                <div className="card">
                  <div className="card-body">
                    <h3 className="h6">{suggestion.title}</h3>
                    <p className="mb-1 text-muted">
                      {[suggestion.focus, suggestion.minutes ? `${suggestion.minutes} min` : undefined, suggestion.difficulty].filter(Boolean).join(' · ')}
                    </p>
                    {suggestion.reason && <p className="mb-0">{suggestion.reason}</p>}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </AsyncContent>
    </CapabilityCard>
  );
}
