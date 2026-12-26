export type User = { _id: string; name: string; email: string; team?: string; fitnessGoal?: string };
export type Team = { _id?: string; name: string; mascot?: string; members?: string[] };
export type Activity = { _id?: string; user?: string; team?: string; type: string; minutes: number; points: number; occurredAt?: string };
export type LeaderboardEntry = { teamName: string; totalPoints: number; rank: number };
export type WorkoutSuggestion = { _id?: string; title: string; focus?: string; minutes?: number; difficulty?: string; reason?: string };

export type NewActivity = { userId: string; teamId: string; type: string; minutes: number };
export type NewTeam = { name: string; mascot: string; members: string[] };
