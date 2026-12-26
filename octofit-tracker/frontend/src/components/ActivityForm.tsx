import { useState, type FormEvent } from 'react';
import { createActivity, describeError } from '../api/client.js';
import type { Team, User } from '../api/types.js';

type Props = { users: User[]; teams: Team[]; onCreated: () => void };
type Feedback = { kind: 'success' | 'error'; text: string };

export function ActivityForm({ users, teams, onCreated }: Props) {
  const [userId, setUserId] = useState('');
  const [teamId, setTeamId] = useState('');
  const [type, setType] = useState('');
  const [minutes, setMinutes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const selectableTeams = teams.filter((team) => team._id);

  if (users.length === 0 || selectableTeams.length === 0) {
    return <p className="text-muted">Players and teams must be available before an entry can be logged.</p>;
  }

  function chooseUser(id: string) {
    setUserId(id);
    const team = users.find((user) => user._id === id)?.team;
    if (team) setTeamId(team);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      await createActivity({ userId, teamId, type: type.trim(), minutes: Number(minutes) });
      setFeedback({ kind: 'success', text: 'Activity logged.' });
      setType('');
      setMinutes('');
      onCreated();
    } catch (error) {
      setFeedback({ kind: 'error', text: `Unable to log activity: ${describeError(error)}` });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form aria-label="Log an activity" className="row g-2 mb-3" onSubmit={submit}>
      <div className="col-md-3">
        <label htmlFor="activity-user" className="form-label">Player</label>
        <select id="activity-user" className="form-select" required value={userId} onChange={(event) => chooseUser(event.target.value)}>
          <option value="">Select player</option>
          {users.map((user) => <option key={user._id} value={user._id}>{user.name}</option>)}
        </select>
      </div>
      <div className="col-md-3">
        <label htmlFor="activity-team" className="form-label">Team</label>
        <select id="activity-team" className="form-select" required value={teamId} onChange={(event) => setTeamId(event.target.value)}>
          <option value="">Select team</option>
          {selectableTeams.map((team) => <option key={team._id} value={team._id}>{team.name}</option>)}
        </select>
      </div>
      <div className="col-md-3">
        <label htmlFor="activity-type" className="form-label">Activity type</label>
        <input id="activity-type" className="form-control" required list="activity-types" value={type} onChange={(event) => setType(event.target.value)} />
        <datalist id="activity-types">
          <option value="run" />
          <option value="walk" />
          <option value="cycle" />
          <option value="strength" />
        </datalist>
      </div>
      <div className="col-md-2">
        <label htmlFor="activity-minutes" className="form-label">Minutes</label>
        <input id="activity-minutes" className="form-control" type="number" min="1" required value={minutes} onChange={(event) => setMinutes(event.target.value)} />
      </div>
      <div className="col-md-1 d-flex align-items-end">
        <button type="submit" className="btn btn-primary" disabled={submitting}>Log</button>
      </div>
      {feedback?.kind === 'success' && <p role="status" className="text-success">{feedback.text}</p>}
      {feedback?.kind === 'error' && <p role="alert" className="text-danger">{feedback.text}</p>}
    </form>
  );
}
