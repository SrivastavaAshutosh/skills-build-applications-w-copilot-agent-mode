import { fetchLeaderboard } from '../api/client.js';
import { useResource } from '../hooks/useResource.js';
import { AsyncContent } from './AsyncContent.js';
import { CapabilityCard } from './CapabilityCard.js';

export default function Leaderboard() {
  const { resource, reload } = useResource(fetchLeaderboard);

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
