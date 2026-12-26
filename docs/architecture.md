# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

- Presentation tier decision: Use React 19 route components plus `src/api/client.ts` for all `/api` URL construction and fetch behavior. Each capability view will explicitly render loading, success, empty, and accessible error states.
- Logic tier decision: Keep Express route handlers thin and place validation and business behavior in explicit backend service functions. Routes will return JSON contract shapes and deliberate 4xx responses for invalid references or resources.
- Data tier decision: Keep required-field and relationship validation in Mongoose schemas. Seed stable demo users, teams, activities, and workouts with upserts, preserve unrelated records, and reconcile a demo user's team membership when it changes.
- Activity tracking approach: Create activities only after validating ObjectId syntax and confirming that both referenced records exist. Derive `points` from the submitted activity type/minutes in one service, and set `occurredAt` to the creation time.
- Team management approach: Reject a team POST when `name` is absent or empty. Preserve submitted `name`, `mascot`, and member IDs, default members to an empty array, and expose the resulting team consistently in create and list responses.
- Leaderboard approach: Aggregate `Activity.points` by team, sum the totals, sort descending, and assign a 1-based rank. Use team names in the response rather than exposing raw team IDs.
- Workout suggestions approach: Resolve the URL email to a user, then prioritize workouts by the user's fitness goal and recent activity focus/type. Include a concise reason that identifies the goal or activity match, and return a 4xx when no user exists.

## Test plan

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
  - Initial result: 4 failures and 1 pass. Failures show missing Mongoose required fields/default behavior for users, teams, activities, and workouts; the seed idempotency test passes. Implement the data tier first.
- API command: `npm run test:api --prefix octofit-tracker/backend`
  - Initial result: 4 failures. Activity/team operations return placeholders, leaderboard has no implementation, and workout responses lack required reasons. Data models must pass first so route and service implementation can be tested against valid records.
- Frontend command: `npm test --prefix octofit-tracker/frontend`
  - Initial result: 15 failures. Route views still show the `Implementation pending` placeholder and do not exercise loading, fetched data, empty states, or accessible API errors. Implement this tier after the API contract passes.
- Backend build command: `npm run build --prefix octofit-tracker/backend`
  - Run after API implementation. It verifies that route, service, model, and test-adjacent TypeScript source compiles without emitting output.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
  - Run after frontend implementation. It verifies TypeScript and the Vite production bundle; a passing build is the final presentation-tier check.
- Completion check: rerun the data, API, and frontend test commands in that order, then both build commands. The implementation is complete only when all five commands pass.
