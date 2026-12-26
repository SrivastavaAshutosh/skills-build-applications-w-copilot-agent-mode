import { getJson, listFrom } from '../api/client.js';
import type { LeaderboardEntry } from '../api/types.js';
import { useResource } from '../hooks/useResource.js';
import { AsyncContent } from './AsyncContent.js';
import { CapabilityCard } from './CapabilityCard.js';

export default function Leaderboard() {
  const { resource, reload } = useResource(() => getJson<Record<string, unknown>>('/api/leaderboard').then((body) => listFrom<LeaderboardEntry>(body, 'leaderboard')));

  return (
    <CapabilityCard title="Leaderboard" description="Compare team point totals.">
      <AsyncContent resource={resource} label="leaderboard" emptyMessage="No leaderboard rankings yet." onRetry={reload}>
        {(entries) => (
          <table className="table table-striped">
            <thead>
              <tr><th scope="col">Rank</th><th scope="col">Team</th><th scope="col">Points</th></tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.teamName}>
                  <th scope="row">{entry.rank}</th>
                  <td>{entry.teamName}</td>
                  <td>{entry.totalPoints}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </AsyncContent>
    </CapabilityCard>
  );
}
