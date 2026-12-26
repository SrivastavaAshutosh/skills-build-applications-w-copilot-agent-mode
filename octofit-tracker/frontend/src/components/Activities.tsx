import { fetchTeams, fetchUsers, getJson, listFrom } from '../api/client.js';
import type { Activity } from '../api/types.js';
import { dataOrEmpty, useResource } from '../hooks/useResource.js';
import { ActivityForm } from './ActivityForm.js';
import { AsyncContent } from './AsyncContent.js';
import { CapabilityCard } from './CapabilityCard.js';

function formatDate(value?: string) {
  const date = value ? new Date(value) : undefined;
  return date && !Number.isNaN(date.getTime()) ? date.toLocaleDateString() : '—';
}

export default function Activities() {
  const { resource, reload } = useResource(() => getJson<Record<string, unknown>>('/api/activities').then((body) => listFrom<Activity>(body, 'activities')));
  const users = dataOrEmpty(useResource(fetchUsers).resource);
  const teams = dataOrEmpty(useResource(fetchTeams).resource);
  const userNames = new Map(users.map((user) => [user._id, user.name]));
  const teamNames = new Map(teams.map((team) => [team._id, team.name]));

  return (
    <CapabilityCard title="Activities" description="Track student activity minutes and points.">
      <ActivityForm users={users} teams={teams} onCreated={reload} />
      <AsyncContent resource={resource} label="activities" emptyMessage="No activities yet." onRetry={reload}>
        {(activities) => (
          <table className="table table-striped">
            <thead>
              <tr><th scope="col">Player</th><th scope="col">Team</th><th scope="col">Type</th><th scope="col">Minutes</th><th scope="col">Points</th><th scope="col">Date</th></tr>
            </thead>
            <tbody>
              {activities.map((activity, index) => (
                <tr key={activity._id ?? index}>
                  <td>{userNames.get(activity.user ?? '') ?? '—'}</td>
                  <td>{teamNames.get(activity.team) ?? '—'}</td>
                  <td>{activity.type}</td>
                  <td>{activity.minutes}</td>
                  <td>{activity.points}</td>
                  <td>{formatDate(activity.occurredAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </AsyncContent>
    </CapabilityCard>
  );
}
