import type { Activity, LeaderboardEntry, NewActivity, NewTeam, Team, User, WorkoutSuggestion } from './types.js';

// Relative /api paths go through the Vite dev proxy, so port 8000 never needs to be public.
export const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '';

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function parseResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let detail = '';
    try {
      const body = await response.json() as { error?: string; message?: string };
      detail = body.error ?? body.message ?? '';
    } catch {
      // The error body is optional; the status code is enough.
    }
    throw new ApiError(response.status, detail || `Request failed with ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export async function getJson<T>(path: string): Promise<T> {
  return parseResponse<T>(await fetch(`${apiBaseUrl}${path}`));
}

export async function postJson<T>(path: string, body: unknown): Promise<T> {
  return parseResponse<T>(await fetch(`${apiBaseUrl}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }));
}

export function listFrom<T>(body: Record<string, unknown>, key: string): T[] {
  const items = body[key];
  if (!Array.isArray(items)) throw new Error('The server returned an unexpected response.');
  return items as T[];
}

async function getList<T>(path: string, key: string): Promise<T[]> {
  return listFrom<T>(await getJson<Record<string, unknown>>(path), key);
}

export const fetchActivities = () => getList<Activity>('/api/activities', 'activities');
export const fetchTeams = () => getList<Team>('/api/teams', 'teams');
export const fetchUsers = () => getList<User>('/api/users', 'users');
export const fetchLeaderboard = () => getList<LeaderboardEntry>('/api/leaderboard', 'leaderboard');
export const fetchSuggestions = (userEmail: string) =>
  getList<WorkoutSuggestion>(`/api/workouts/suggestions/${encodeURIComponent(userEmail)}`, 'suggestions');

export async function createActivity(input: NewActivity): Promise<Activity> {
  return (await postJson<{ activity: Activity }>('/api/activities', input)).activity;
}

export async function createTeam(input: NewTeam): Promise<Team> {
  return (await postJson<{ team: Team }>('/api/teams', input)).team;
}

export function describeError(error: unknown): string {
  if (error instanceof ApiError) {
    return error.status >= 500 ? `the service is unavailable (${error.status}). Please try again.` : error.message;
  }
  if (error instanceof TypeError) return 'the server could not be reached. Please try again.';
  return error instanceof Error ? error.message : 'an unexpected error occurred.';
}
