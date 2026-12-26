import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App.js';

type Handler = (url: string, init?: RequestInit) => Response | undefined;

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const users = [{ _id: 'u1', name: 'Mona', email: 'mona@example.com', team: 't1', fitnessGoal: 'endurance' }];
const teams = [{ _id: 't1', name: 'Octocats', mascot: 'Mona', members: ['u1'] }];

function mockApi(handler: Handler) {
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const custom = handler(url, init);
    if (custom) return custom;
    if (url.endsWith('/api/users')) return json({ users });
    if (url.endsWith('/api/teams')) return json({ teams });
    return json({ error: 'Not found' }, 404);
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function renderRoute(route: string) {
  return render(<MemoryRouter initialEntries={[route]}><App /></MemoryRouter>);
}

const postBodies = (fetchMock: ReturnType<typeof mockApi>, path: string) =>
  fetchMock.mock.calls
    .filter(([url, init]) => String(url).endsWith(path) && init?.method === 'POST')
    .map(([, init]) => JSON.parse(String(init?.body)));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('activities', () => {
  const activity = { _id: 'a1', user: 'u1', team: 't1', type: 'run', minutes: 30, points: 30, occurredAt: '2026-01-10T12:00:00.000Z' };

  async function logActivity(user: ReturnType<typeof userEvent.setup>) {
    await user.selectOptions(await screen.findByLabelText('Player'), 'u1');
    await user.type(screen.getByLabelText('Activity type'), 'run');
    await user.type(screen.getByLabelText('Minutes'), '30');
    await user.click(screen.getByRole('button', { name: 'Log' }));
  }

  it('shows player and team names, then logs an activity and refreshes the list', async () => {
    const saved: typeof activity[] = [];
    const fetchMock = mockApi((url, init) => {
      if (!url.endsWith('/api/activities')) return undefined;
      if (init?.method === 'POST') {
        saved.push(activity);
        return json({ activity }, 201);
      }
      return json({ activities: saved });
    });
    renderRoute('/activities');
    expect(await screen.findByText('No activities yet.')).toBeInTheDocument();

    await logActivity(userEvent.setup());

    expect(await screen.findByRole('status')).toHaveTextContent('Activity logged.');
    expect(postBodies(fetchMock, '/api/activities')).toEqual([{ userId: 'u1', teamId: 't1', type: 'run', minutes: 30 }]);
    expect(await screen.findByRole('cell', { name: 'Mona' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Octocats' })).toBeInTheDocument();
  });

  it('shows the server message when the API rejects the new activity', async () => {
    mockApi((url, init) => {
      if (!url.endsWith('/api/activities')) return undefined;
      return init?.method === 'POST' ? json({ error: 'User or team not found' }, 404) : json({ activities: [] });
    });
    renderRoute('/activities');
    await logActivity(userEvent.setup());
    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to log activity: User or team not found');
  });
});

describe('teams', () => {
  it('creates a team with selected members and refreshes the list', async () => {
    const saved: unknown[] = [];
    const fetchMock = mockApi((url, init) => {
      if (!url.endsWith('/api/teams')) return undefined;
      if (init?.method === 'POST') {
        const team = { _id: 't2', ...JSON.parse(String(init.body)) };
        saved.push(team);
        return json({ team }, 201);
      }
      return json({ teams: saved });
    });
    renderRoute('/teams');
    const user = userEvent.setup();
    await user.type(await screen.findByLabelText('Team name'), 'Robocats');
    await user.type(screen.getByLabelText('Mascot'), 'Hubot');
    await user.selectOptions(await screen.findByLabelText('Members'), 'u1');
    await user.click(screen.getByRole('button', { name: 'Create' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Team created.');
    expect(postBodies(fetchMock, '/api/teams')).toEqual([{ name: 'Robocats', mascot: 'Hubot', members: ['u1'] }]);
    expect(await screen.findByRole('cell', { name: 'Robocats' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Mona' })).toBeInTheDocument();
  });
});

describe('workout suggestions', () => {
  it('requests suggestions for the chosen player and reports unknown players', async () => {
    const fetchMock = mockApi((url) => {
      if (url.endsWith('/mona%40example.com')) return json({ suggestions: [{ title: 'Intervals', focus: 'endurance', minutes: 30, difficulty: 'moderate', reason: 'Matches your endurance goal' }] });
      if (url.includes('/api/workouts/suggestions/')) return json({ error: 'User not found' }, 404);
      return undefined;
    });
    renderRoute('/workouts');
    expect(await screen.findByText('Intervals')).toBeInTheDocument();
    expect(screen.getByText('Matches your endurance goal')).toBeInTheDocument();

    const user = userEvent.setup();
    const email = screen.getByLabelText('Player email');
    await user.clear(email);
    await user.type(email, 'nobody@example.com');
    await user.click(screen.getByRole('button', { name: 'Show suggestions' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to load workout suggestions: User not found');
    expect(fetchMock).toHaveBeenCalledWith('/api/workouts/suggestions/nobody%40example.com');
  });
});

describe('error recovery and routing', () => {
  it('reloads the leaderboard when "Try again" is chosen after a failure', async () => {
    let calls = 0;
    mockApi((url) => {
      if (!url.endsWith('/api/leaderboard')) return undefined;
      calls += 1;
      return calls === 1 ? json({ error: 'down' }, 503) : json({ leaderboard: [{ teamName: 'Octocats', totalPoints: 40, rank: 1 }] });
    });
    renderRoute('/leaderboard');
    expect(await screen.findByRole('alert')).toHaveTextContent(/unavailable/i);
    await userEvent.setup().click(screen.getByRole('button', { name: 'Try again' }));
    await waitFor(() => expect(screen.getByRole('cell', { name: 'Octocats' })).toBeInTheDocument());
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('explains when a page does not exist', () => {
    mockApi(() => undefined);
    renderRoute('/nowhere');
    expect(screen.getByText(/page not found/i)).toBeInTheDocument();
  });
});
