import { fetchUsers, getJson, listFrom } from '../api/client.js';
import type { Team } from '../api/types.js';
import { dataOrEmpty, useResource } from '../hooks/useResource.js';
import { AsyncContent } from './AsyncContent.js';
import { CapabilityCard } from './CapabilityCard.js';
import { TeamForm } from './TeamForm.js';

export default function Teams() {
  const { resource, reload } = useResource(() => getJson<Record<string, unknown>>('/api/teams').then((body) => listFrom<Team>(body, 'teams')));
  const users = dataOrEmpty(useResource(fetchUsers).resource);
  const userNames = new Map(users.map((user) => [user._id, user.name]));

  return (
    <CapabilityCard title="Teams" description="Manage teams and members.">
      <TeamForm users={users} onCreated={reload} />
      <AsyncContent resource={resource} label="teams" emptyMessage="No teams yet." onRetry={reload}>
        {(teams) => (
          <table className="table table-striped">
            <thead>
              <tr><th scope="col">Team</th><th scope="col">Mascot</th><th scope="col">Members</th></tr>
            </thead>
            <tbody>
              {teams.map((team, index) => {
                const members = (team.members ?? []).map((member) => userNames.get(member) ?? member);
                return (
                  <tr key={team._id ?? index}>
                    <td>{team.name}</td>
                    <td>{team.mascot ?? '—'}</td>
                    <td>{members.length > 0 ? members.join(', ') : 'None yet'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </AsyncContent>
    </CapabilityCard>
  );
}
