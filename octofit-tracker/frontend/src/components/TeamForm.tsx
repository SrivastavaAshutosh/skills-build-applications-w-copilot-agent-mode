import { useState, type FormEvent } from 'react';
import { createTeam, describeError } from '../api/client.js';
import type { User } from '../api/types.js';

type Props = { users: User[]; onCreated: () => void };
type Feedback = { kind: 'success' | 'error'; text: string };

export function TeamForm({ users, onCreated }: Props) {
  const [name, setName] = useState('');
  const [mascot, setMascot] = useState('');
  const [members, setMembers] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      await createTeam({ name: name.trim(), mascot: mascot.trim(), members });
      setFeedback({ kind: 'success', text: 'Team created.' });
      setName('');
      setMascot('');
      setMembers([]);
      onCreated();
    } catch (error) {
      setFeedback({ kind: 'error', text: `Unable to create team: ${describeError(error)}` });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form aria-label="Create a team" className="row g-2 mb-3" onSubmit={submit}>
      <div className="col-md-4">
        <label htmlFor="team-name" className="form-label">Team name</label>
        <input id="team-name" className="form-control" required value={name} onChange={(event) => setName(event.target.value)} />
      </div>
      <div className="col-md-3">
        <label htmlFor="team-mascot" className="form-label">Mascot</label>
        <input id="team-mascot" className="form-control" required value={mascot} onChange={(event) => setMascot(event.target.value)} />
      </div>
      {users.length > 0 && (
        <div className="col-md-4">
          <label htmlFor="team-members" className="form-label">Members</label>
          <select
            id="team-members"
            multiple
            className="form-select"
            value={members}
            onChange={(event) => setMembers(Array.from(event.target.selectedOptions, (option) => option.value))}
          >
            {users.map((user) => <option key={user._id} value={user._id}>{user.name}</option>)}
          </select>
        </div>
      )}
      <div className="col-md-1 d-flex align-items-end">
        <button type="submit" className="btn btn-primary" disabled={submitting}>Create</button>
      </div>
      {feedback?.kind === 'success' && <p role="status" className="text-success">{feedback.text}</p>}
      {feedback?.kind === 'error' && <p role="alert" className="text-danger">{feedback.text}</p>}
    </form>
  );
}
