# Specter: Complete Project and Interview Notes

This guide describes the checked-in implementation and distinguishes working behavior from planned or incomplete behavior. The architecture source of truth is [`docs/SPECTER_PROMPT.md`](./docs/SPECTER_PROMPT.md); `docs/design/` contains visual reference images and the logo, not detailed technical specifications. Do not describe a planned feature as complete unless it is listed as verified below.

## 1. Interview-ready overview

Specter is a social photo/video application with a React single-page frontend and an Express/MongoDB backend. The backend is a **modular monolith**: features have separate route, controller, service, validation, and Mongoose model files, but run in one Node process and share one database connection. The frontend is organized by feature and talks to the API over HTTP using cookies; Socket.IO is also initialized for realtime features.

The high-level request path is:

```text
Browser URL
  -> React Router + authentication/theme/notification providers
  -> feature page/component
  -> shared API client or feature API helper
  -> Vite /api proxy (development) or deployed API origin
  -> Express middleware
  -> route -> authentication/validation -> controller or service
  -> Mongoose model -> MongoDB
  -> JSON response -> frontend state/cache update
```

For realtime traffic, the browser opens a separate Socket.IO connection. HTTP remains the durable path for fetching and mutating application data; sockets provide a low-latency event channel.

## 2. Stack and responsibilities

| Layer | Main technologies | Responsibility |
|---|---|---|
| Browser UI | React 19, React Router 7, Vite, SCSS | Screens, navigation, user interaction, responsive theme |
| Client state/network | Context, TanStack Query, Axios, Socket.IO client | Auth/session state, server state, HTTP and realtime communication |
| HTTP API | Node.js, Express 5, Zod | Middleware, routing, validation, API response/error handling |
| Persistence | MongoDB, Mongoose | User/content records, references, indexes, counters and sessions |
| Media | Multer, ImageKit SDK | Current backend accepts multipart media and uploads it from the server |
| Quality/runtime | Vitest, Supertest, Playwright, Pino, Helmet, rate limiting | Tests, structured logs, security headers and request throttling |

Backend modules are CommonJS; frontend modules use ESM. `Backend/server.js` is the process entry point. `Backend/src/app.js` configures Express and mounts routes. `Frontend/src/main.jsx` mounts React; `Frontend/src/App.jsx` owns providers and browser routes.

## 3. Source tree and module connections

```text
Backend/
  server.js                    process startup, DB connection, HTTP + Socket.IO
  src/app.js                   Express middleware, API mounts, health/errors
  src/config/                  MongoDB, ImageKit, Pino configuration
  src/routes/                  HTTP paths and middleware order
  src/controllers/             HTTP request/response orchestration
  src/services/                 reusable feature rules and database operations
  src/models/                   Mongoose schemas and indexes
  src/validations/              Zod request schemas
  src/middlewares/              auth, validation, logging, errors
  src/common/                   shared API errors, async and response helpers
  src/utils/                    cookies and cursor helpers
  src/sockets.js                Socket.IO authentication and room/event wiring
  tests/                        Vitest/Supertest tests

Frontend/
  src/main.jsx                  React DOM entry and global styles
  src/App.jsx                   providers and React Router routes
  src/features/<feature>/       pages/components/hooks/API helpers by feature
  src/features/shared/          app shell, theme and shared HTTP client
  e2e/                          Playwright browser tests
```

The intended backend separation is route → controller → service → model. It is not perfectly consistent: some route modules call a service directly, and the profile controller currently delegates directly to service handlers. Interviewers may ask about that tradeoff and how stricter separation would improve testability.

## 4. Boot and request lifecycle

### Backend boot sequence

1. `server.js` loads environment variables.
2. It creates the HTTP server around the Express app and attaches Socket.IO.
3. It connects to MongoDB.
4. Only after DB connection succeeds, it listens on `PORT` (default `3000`).
5. Shutdown handlers stop accepting HTTP traffic and close MongoDB.

`GET /health` is the liveness endpoint. A running process is not proof that the database or external media service is healthy; the health response should be interpreted accordingly.

### Express middleware and route handling

`src/app.js` applies Helmet, request logging, JSON/urlencoded body parsers, cookie parsing, credentialed CORS, and a global rate limiter. Auth routes receive a stricter limiter. It mounts both legacy `/api/...` paths and versioned `/api/v1/...` aliases, then health, 404, and error handlers.

An authenticated, validated request generally proceeds as:

```text
request with auth cookie
  -> identifyUser verifies JWT + server-side session
  -> validate parses params/query/body with Zod
  -> route invokes controller or service
  -> Mongoose performs reads/writes
  -> sendSuccess formats success, or ApiError reaches errorHandler
```

The auth middleware sets `req.user.id`; authorization should use that trusted identity, not a caller-supplied owner ID. The validation middleware stores parsed values under `req.validated`. The common response helper emits a consistent success envelope; the error middleware emits a common failure envelope.

## 5. Authentication and session model

The browser sends credentials through HttpOnly cookies. The access token identifies a user and session; middleware verifies the token and checks the corresponding unexpired session record. Refresh tokens are stored as hashes in MongoDB and rotated on refresh. Logout revokes the active session; logout-all revokes all sessions for the authenticated user. Passwords are hashed with bcrypt before storage.

Why this design is useful:

- HttpOnly cookies prevent ordinary client-side JavaScript from reading the bearer token.
- A hashed refresh token is not directly reusable if the session collection is exposed.
- A persisted session enables logout/revocation beyond JWT expiry.
- Short-lived access credentials and refresh rotation reduce the replay window.

Cookie auth still requires careful CORS, SameSite/Secure, CSRF, and deployment-origin configuration. Do not claim CSRF protection, email verification, password reset, or session-management UI unless those routes and flows are implemented and verified.

## 6. Main data relationships

Mongoose models represent separate collections; references use ObjectIds. Unique indexes enforce several important relationships even under concurrent requests.

| Model/concept | Relationships and purpose |
|---|---|
| User | Account identity, credentials, settings and account-level data |
| Session | User, hashed refresh credential, expiry and device/request metadata |
| Profile | Extended profile fields, avatar, privacy and counters; one profile per user |
| Follow | `follower` → `following`; pending/accepted/rejected relationship state |
| Block | `blocker` → `blocked`; unique pair, used to deny selected cross-user interactions |
| Post / Like | Author-owned media record and user-to-post like edge |
| Comment / CommentLike | Post and author references, optional parent, likes/count/deletion state |
| Collection | User-owned organization of saved post IDs |
| Reel / ReelLike | Short-form media and user-to-reel like edge |
| Story | User-owned ephemeral/highlight content with audience visibility |
| Notification | Recipient, sender, type, related record and read state |
| Message | Sender/recipient, content/media, read/deletion state |
| HiddenWord / CloseFriend | User safety terms and close-friend relationship data |

Counter fields are denormalized for efficient reads. Each update must correspond to an actual edge insert/delete; unique constraints and transactions help prevent drift, but a reconciliation job is a useful production follow-up.

## 7. Feature-by-feature flows

### Feed, posts and likes

The feed supports two cursor-paginated modes: Following returns the authenticated user's posts and posts from accepted follows; For You returns public-account posts plus the viewer's own posts. The For You aggregation excludes private authors unless they are the viewer, and both modes exclude blocked users. The shared post service returns a restricted author projection and batches like-state lookups rather than issuing one query per post.

Post creation currently sends a multipart image to the backend. Multer applies upload limits; the server uploads to ImageKit and persists the resulting media URL. If database persistence fails after upload, the controller attempts to delete the orphaned ImageKit file. This is **server-mediated upload**, not the prompt's planned direct browser-to-ImageKit signed upload flow.

Like/unlike operations use a user/post relationship record and update counts only when the edge changes. Unique indexes protect against duplicate likes; optimistic UI should restore cached data if a request fails.

### Profile, follows and blocks

Profile endpoints expose self/other profile data and follower/following lists. Follow requests can be pending for private accounts; only the recipient can accept/reject a request. Suggestions exclude followed/currently blocked users.

The block feature now persists a unique block relationship, removes both directions of follow edges, and checks blocks in profile visibility, follow attempts, post/comment visibility, reel visibility/feed, story visibility, message sending/history, search, and notification retrieval/creation. These are selected shared-service checks, not proof of complete enforcement across every feature; two-account authorization tests and a wider privacy audit are still required.

### Comments and collections

Comments are attached to a post and can reference a parent comment. Creation updates the post comment counter; deletion soft-deletes the comment and decrements the counter. Comment likes have a separate relationship model and are checked with post visibility. Collections organize saved post IDs for one user. The Saved page expands a collection to fetch its saved posts, show image/caption/author, and remove an item. The API returns only posts still visible to the collection owner (public, own, or accepted-follow private content); blocked, deleted, and inaccessible private posts are omitted. Adding a post also verifies that the user can currently view it.

### Reels, stories and highlights

The Reels page fetches the viewer's and accepted follows' reels with cursor pagination, renders playable native video controls, and supports optimistic likes with rollback on API errors. The backend increments views as reels are fetched. There is no reel creation/upload API or composer yet, so this page is a viewer rather than a complete reel publishing workflow.

Stories support multipart image/video uploads to ImageKit, audience selection (`public`, `followers`, `close_friends`), a personalized active-story feed, cursor pagination, 24-hour expiry, owner deletion, unique view tracking, and highlights containing active stories. This is server-mediated upload, not the prompt's signed direct upload flow. TTL cleanup and full highlight authorization still need environment-level verification; advanced stickers, polls/questions, replies and timed auto-advance are not implemented.

### Search and notifications

Search routes support users/posts/tags and include protections such as regex escaping and visibility filtering in the implemented query paths. Recent searches are persisted per user, deduplicated, capped at ten, and can be cleared; database-backed tests remain unverified. Notifications can be retrieved and updated through API services; realtime delivery needs separate verification from durable REST behavior.

### Messages and Socket.IO

The message service checks recipient messaging preferences and current block state before sending. In Explore, search results now expose follow/request status and a Message action. Incoming follow requests can be accepted/rejected from the Explore page. The Message action opens `/messages?recipient=<userId>`, so the recipient conversation can be started even when no dialog exists yet. The Messages page still loads history and sends text via REST; realtime message delivery, group conversations, delivery/read behavior, and reconnect semantics still need audit against the prompt.

### Settings and safety

Hidden-word routes exist, and user settings store message/privacy preferences. The prompt additionally requires mute, restrict, report, session management, password changes, account deletion/deactivation, and admin review. Presence of a settings page or schema field does not prove these flows are implemented.

## 8. Frontend composition and design

`App.jsx` builds the React Router route tree and provides Auth, Theme, Query Client, and Notification contexts. Protected routes use the auth provider; the shared shell provides navigation. Feature folders keep page components and feature logic grouped together. A central Axios client uses `/api/v1`, credentials, and refresh handling; Vite proxies `/api` and `/socket.io` to the backend in development (currently `http://localhost:3001` by default, configurable with `VITE_API_PROXY_TARGET`).

The mockups in `docs/design/` establish a visual direction: dark/light spectral-glass palette, vertical story rail, floating bottom navigation dock, media-first layout, and distinctive Specter logo. They are references, not proof that every responsive state, motion, keyboard flow, or WCAG requirement is complete. Compare actual UI behavior at mobile and desktop widths when reviewing the design.

## 9. Development commands

```powershell
# Backend tests
Set-Location .\Backend
npm test

# Frontend checks/build
Set-Location ..\Frontend
npm run lint
npm run build

# Local servers (requires configured backend environment and reachable MongoDB)
Set-Location ..\Backend
npm start
# In a second terminal:
Set-Location .\Frontend
npm run dev
```

The expected Vite development address is usually `http://localhost:5173`; the API defaults to `http://localhost:3000`. These are expected addresses, not a promise that a server is running or reachable.

### Validation in this audit session

- `Frontend`: `npm.cmd run lint` passed.
- `Frontend`: `npm.cmd run build` passed.
- `Backend`: `node --check` over `Backend/src/**/*.js` and `Backend/server.js` passed; `require('./src/app')` and `require('./src/sockets')` succeeded without opening listeners.
- `Backend`: the first `npm.cmd test -- --reporter=dot` run completed with 12 passing and 1 failing test. It found that refresh tokens could be identical when refreshed within one second. A random JWT ID was added, and the logout-all test now checks the still-held access cookie. The rerun was blocked before tests by MongoMemoryServer loopback `EACCES`; the fix remains integration-unverified.
- `Backend`: a focused run of `npm.cmd test -- collection.controller.test.js post.controller.test.js` passed (6 tests). It covered feed membership and saved-post privacy/block filtering. After adding a separate assertion for rejecting a save of inaccessible private content, a rerun was blocked by MongoMemoryServer loopback `EACCES`; that new assertion is not integration-verified.
- `Frontend`: after the Stories, Reels, and Saved collection UI work, `npm.cmd run lint` and `npm.cmd run build` passed.
- `Frontend`: `npm.cmd run test:e2e -- --list` passed test discovery; browser flows were not executed.
- Focused Playwright scenarios for the Explore follow/request/chat flow were added, but execution could not start because browser binaries are not installed in this environment.
- Browser smoke check: `http://localhost:5173/` loaded and, after the backend port change, `http://localhost:3001/health` returned `200` with status `ok`. The authenticated feature flow was not verified; no test records were created.
- Desktop UI automation returned no windows, and shell HTTP requests to loopback were inaccessible from this session.

## 10. Known gaps against the architecture prompt

The prompt is aspirational and stricter than the current implementation. Confirm these before representing the project as production-ready:

1. Architecture is feature-separated folders, not the requested `modules/<feature>/...` layout.
2. Media flow is not the required signed direct upload with server-side fileId/folder/type/size/duration verification.
3. Posts are not the complete multi-media/crop/draft/edit/archive/pin workflow; reels lack a complete creation/upload path.
4. Story expiry/cleanup needs production verification; full viewer/reply/poll/question behavior is incomplete.
5. Reel creation/upload is not implemented. The Reels page is a paginated viewer with likes only.
6. Recent-search history persistence was added in this audit, but its database-backed behavior still needs test coverage.
7. Block enforcement is newly implemented across selected paths, including search, messages, notifications and story/post/reel reads, but still needs complete coverage and two-account tests.
8. Mute/restrict/report/admin, session/password/account controls and some DM/group/socket requirements are incomplete or not verified.
9. Redis/BullMQ adapters, cleanup/reconciliation jobs, full accessibility/motion checks, and deployment verification are not established by the checks above.
10. Authenticated browser flows remain unverified in this sandbox; no user-account test data was written.

## 11. Files not needed to serve the normal application

Not needed at request runtime does not mean safe to delete.

| File/folder | Runtime? | Why keep it |
|---|---|---|
| `Backend/tests/`, `Frontend/e2e/` and test configs | No | Regression and browser tests |
| `Frontend/dist/` | No in dev | Generated production build output |
| `Backend/scripts/`, `seed.js` | No | Migration, data setup and maintenance tasks |
| `Backend/Dockerfile`, `docker-compose.yml` | No for direct local run | Container workflows |
| `docs/`, `README.md`, `taskCompleted.md` | No | Design, setup, audit/history notes |
| `node_modules/` | No as source | Regenerated from package manifests/lockfiles |
| `package-lock.json` | Not loaded at runtime | Reproducible dependency installation; keep it |
| `.env.example` | No | Documents variable names; never store real credentials in it |

Avoid deleting `*.md` notes or generated files without checking whether they are part of the team workflow. In particular, do not delete tests, migrations, deployment files, or lockfiles merely because the application can start without them.

## 12. Interview questions and answer cues

### Architecture

**What is Specter and how is it structured?**  
React SPA plus an Express/Mongoose modular monolith. Features are separated into route/controller/service/model/validation files but share one process and database.

**Walk through a request.**  
React page calls the shared API client; Express applies parsing, CORS, logging and rate limits; auth and Zod validation run at the route; controller/service applies business rules; Mongoose accesses MongoDB; the shared response/error layer returns JSON; React Query/context updates the UI.

**Why keep both REST and Socket.IO?**  
REST is durable and queryable for writes/history. Socket.IO can deliver low-latency updates. The database, not an ephemeral socket event, should be the source of truth.

### Data and correctness

**Why are likes/follows separate documents?**  
They are relationships with their own uniqueness and lifecycle. Compound unique indexes prevent duplicate edges; counters can be updated only when an edge is actually inserted or removed.

**Why cursor pagination?**  
Using `(createdAt, _id)` avoids deep offset scans and gives deterministic ordering when timestamps tie. Clients pass the next cursor rather than a page number.

**How do private profiles and blocks differ?**  
Private profiles gate access based on follow approval. A block is a bilateral interaction/visibility restriction and must be enforced server-side across all relevant feature queries, not just hidden in the UI.

### Authentication/security

**Why use an HttpOnly cookie and a server-side session?**  
JavaScript cannot directly read the cookie, while the persisted session allows refresh rotation and revocation. Correct CSRF/CORS/SameSite/Secure configuration remains necessary.

**How do you prevent IDOR?**  
Derive actor identity from verified `req.user.id`, validate resource identifiers, and include owner/recipient checks in the database lookup or business rule before mutation. Add tests where a second account attempts the same action.

**What protects an ImageKit upload?**  
The current upload is server-mediated. The planned direct-upload design needs short-lived signatures, then server verification of file IDs, user folder, media type, size and duration; a client-provided URL alone is not trusted.

### Testing and operations

**What is verified right now?**  
Frontend ESLint/build and backend syntax/module loading pass. A first backend test run found one refresh-rotation failure, which was fixed but could not be rerun because MongoMemoryServer loopback binding returned sandbox `EACCES`. The browser loaded the app and health endpoint, but authenticated feature flows were not tested.

**What would you do before production?**  
Run two-account authorization tests, complete block/privacy coverage, verify media authorization and cleanup, run backend integration and browser tests in an environment permitting test DB ports, audit secrets/config, and validate deployment, observability and recovery flows.

## 13. Short interview checklist

- Explain modular monolith vs microservices and show the request path.
- Walk through login, cookie/session verification, refresh rotation and logout.
- Explain ObjectId references, compound indexes, counter consistency and cursor pagination.
- Describe what is implemented versus planned; be honest about gaps and test blockers.
- Be ready to demonstrate a two-user authorization test and a post upload flow.
- Do not claim the app is production-ready or currently running without an actual deployment/test result.
