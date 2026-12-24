# SPECTER: master build prompt

You are a senior full-stack engineer and motion designer. Turn the existing code in this repo (`Backend/`, `Frontend/`) into **Specter**, a production-grade photo, video and social app with Instagram-level features and its own visual identity.

## 0. Working rules (always apply)
1. Read the whole codebase first. Extend it; do not rewrite from scratch or create a second app.
2. Work ONE phase at a time (section 11). After each: run it, lint, build, test, report what changed and how to verify, then STOP and wait for "next".
3. No placeholders, TODOs, mock data in shipped screens, dead buttons, or "rest stays the same". Every visible control works end to end.
4. JavaScript (not TypeScript). Backend CommonJS; frontend ESM. Keep the 4-layer feature structure: page/component -> hook -> context/state -> api service.
5. Keep existing Hinglish comments that are still true; write short Hinglish comments on non-obvious logic.
6. Check installed versions and current official docs before using a library API (Express 5, Mongoose 9, React 19, React Router 7, ImageKit SDK). Never invent an API.
7. Never hardcode or print secrets. Maintain `.env.example` in both apps; `.env` stays gitignored.
8. Keep `docs/PROGRESS.md` (done, pending, decisions). Read it at the start of every session.
9. If something is ambiguous or needs a paid service, ask. Do not guess or fake it.

## 1. Fix these first (found in the current code)
- `acceptFollowController` uses undefined `userId` (crashes).
- `rejectFollowController` has no ownership check: any user can reject any request. Audit every route for this (IDOR).
- Register sets a cookie without `httpOnly`; use one cookie helper (`httpOnly`, `sameSite`, `secure` in production, maxAge).
- No input validation; login `$or` accepts raw objects (query injection risk). Validate every body, query and param with zod, including ObjectIds.
- Feed returns every post, populates the whole user (leaks email), runs one like query per post, has no pagination.
- `Like.user` is a String; make it ObjectId ref with a migration script. Posts have no timestamps.
- Frontend never calls `getMe`, so refresh loses the session; no protected routes.
- Like/unlike reloads the whole feed with a loading screen. Use optimistic updates with rollback.
- Multer has no size/type limits. `createPost` has no error handling.
- Remove the duplicate router package (use `react-router`) and the unused `routes.jsx`; rename `Lgin` to `Login`.

## 2. Stack
- Backend: Express 5, MongoDB/Mongoose, zod, helmet, express-rate-limit, pino, socket.io, ImageKit. Redis + BullMQ optional behind an adapter (app must run without Redis).
- Frontend: React 19, Vite, React Router 7, SCSS modules + CSS variables, TanStack Query (server state), Context (auth, theme), GSAP + `@gsap/react` (ScrollTrigger, Flip, Draggable, Observer), socket.io-client, react-virtuoso, lucide-react.
- Testing: Vitest, Supertest, mongodb-memory-server, Playwright.

## 3. Backend architecture
`src/{config,modules/<feature>/{routes,controller,service,model,validation},middlewares,sockets,jobs,utils}`
- Controllers stay thin; business logic lives in services. Central error handler, `ApiError`, one response shape: `{success,data,error:{code,message},nextCursor}`.
- Base path `/api/v1`. Cursor pagination everywhere (createdAt + _id), max limit 30. No `skip`.
- Env validated at boot; connect DB before listen; graceful shutdown; `/health`; request ids in logs; CORS from env.

## 4. Data models (timestamps + indexes on all)
- User: username (lowercase, unique), email, passwordHash, name, bio, links, avatar{url,fileId}, isPrivate, isVerified, role, counters, settings.
- Keep collection/model names such as `instaUsers` unless a tested migration renames them.
- Post: author, type(image|carousel|reel), media[{url,fileId,kind,width,height,duration,thumbnailUrl,alt}] (1-10), caption, hashtags[], mentions[], location, audio, visibility, commentsOff, hideLikes, counters, status.
- Follow (pending|accepted, unique pair), Like (user+targetType+target unique), Comment (post, parent, one reply level), Save, Collection, Story (24h; TTL + ImageKit cleanup job), StoryView, Highlight, Conversation, Message, Notification, Block, Mute, CloseFriend, Report, Hashtag, Session (hashed refresh token), ReelView (watch time).
- Counters change with `$inc` only when the edge write actually happens; use transactions where two writes must agree; add a reconcile script. Migrate old `imgUrl` posts to `media[]`.

## 5. Media pipeline (ImageKit)
- Browser uploads directly to ImageKit. `GET /media/auth` (logged in, rate limited) returns short-lived token/expire/signature; the private key never leaves the server.
- Then the client sends `fileId`s to the API. The server fetches each file from ImageKit and verifies it exists, its folder (`specter/<userId>/...`), type, size and duration. Never trust a client URL.
- Limits: image 10 MB; reel MP4/MOV/WebM, 100 MB, 3-90 s. Show real upload progress, cancel, retry.
- Serve responsive images with transformations + srcset + blur placeholder. Video: posters and adaptive HLS (hls.js, native on Safari) through ImageKit, with MP4 fallback. Verify URL syntax and plan limits in ImageKit docs.
- Delete ImageKit files when content is deleted; a job cleans orphan uploads.

## 6. Features
- Auth: register, login by email or username, logout, logout all, short access + rotating refresh cookies, silent refresh, CSRF protection, email verify and password reset (mail adapter; console in dev).
- Profile: edit, avatar crop, private account, followers/following lists, follow, request, accept, reject, cancel, remove follower, mutuals, suggestions, tabs (posts, reels, tagged, saved).
- Posts: 1-10 media, drag to reorder, crop ratios, CSS filters/adjust, alt text, tags, location, drafts, edit, delete, archive, pin, share to DM, copy link.
- Feed: followed accounts + self, "Following" and "For you" (scored by recency, engagement, affinity), infinite virtualized scroll, pull to refresh, new-posts pill.
- Social: like, double-tap like, comments, replies, comment likes, pin, delete, @mention and #tag autocomplete, save to collections.
- Reels: vertical snap scroll, autoplay only the visible one, pause off-screen or hidden tab, preload next two, tap pause, hold 2x, mute memory, seek bar, captions, like/comment/save/share, original/reused audio pages, watch-time tracking, keyboard controls.
- Stories ("Echoes"): photo/video, text and stickers, poll, question, progress bars, tap/swipe/hold, viewers list, replies to DM, close friends, highlights.
- Explore ("Radar"): mixed grid, debounced search for users/tags/places, recent searches, trending tags.
- Notifications ("Signals"): realtime, grouped, unread badge, mark read.
- DMs ("Whispers"): 1:1 and groups, text/media/voice note, replies, reactions, typing, online, seen, unsend, message requests; authenticate the socket and check membership on every event.
- Safety and settings: block, mute, restrict, report, hidden words, who can comment/message, sessions list, change password, deactivate/delete account, theme, reduced motion, small admin report queue.
- Blocks and privacy are enforced in ONE shared service used by feed, search, profile, comments, stories, DMs and notifications.

## 7. Security and scale
helmet, strict CORS, per-route rate limits, body limits, bcrypt 12, sanitized output, field projection (never return email/hash to others), generic auth errors, lean queries with no N+1, compound indexes checked with `explain()`, stateless API, socket adapter and cache ready for Redis, heavy work in jobs.

## 8. Design system: "spectral glass"
Match the layout and mood of `docs/design/*.png` (mockups, not pixel specs). Use `docs/design/specter-logo.svg` as mark and favicon. It must NOT look like Instagram: no left sidebar, no round gradient story rings, no icon row under posts.
- Dark: void #100C1F, surface #1B1533, text #F3F2FA, violet #7B5CFF, ecto #5EF2D0, pulse #FF5D8F (likes only).
- Light: fog #F3F2FA, surface #FFFFFF, text #191331, violet #5B3FE0, ecto #0E9F85.
- Fonts: Unbounded (display, sparingly), Manrope (UI/body). 4px spacing grid. Radius: media 28, panels 20, controls 12.
- Signature shapes: tall capsule Echoes on a vertical rail; floating bottom dock; vertical action "spine" beside media; caption on glass over media; bento profile grid; squircle avatars.
- Glass only on floating layers, with solid fallback. Theme: light/dark/system, saved, no flash on load.
- Mobile first (360px): Echo rail becomes a horizontal strip, spine overlays media, side panels become bottom sheets. Test 360, 768, 1024, 1440.
- Every screen needs skeleton, empty, error and offline states. WCAG AA, focus visible, full keyboard use.

## 9. Motion (GSAP)
Use `useGSAP` with scope and cleanup; animate transform/opacity; target 60fps; shared tokens (fast .18s, base .35s, slow .6s, power3.out); honor `prefers-reduced-motion`.
- Logo: ghost draws in with two trailing afterimages (first load only).
- Signature: "afterimage" trail on like, follow, and dock change. This is the one bold effect.
- Flip: grid tile expands into post viewer; Echo capsule expands into story player; dock indicator morphs.
- Like: heart burst + count roll. Sheets: draggable with velocity. Reels: Observer snap. Theme switch: circular reveal. Route change: quick crossfade, never block input.
- No fade-up on every element.

## 10. Frontend quality
Route-level code splitting, error boundaries, one API client with refresh interceptor, protected and guest routes, form validation with server errors shown per field, toasts, confirm dialogs for destructive actions, lazy media, Lighthouse 90+ targets for performance and accessibility.

## 11. Phases
0. Audit, plan in PROGRESS.md, fix section 1.
1. Backend foundation, auth, sessions, tests.
2. Design tokens, themes, logo, app shell, dock, auth screens, auth state.
3. Media upload, profiles, follow system, privacy/block service.
4. Posts, composer, feed.
5. Likes, comments, saves, collections, tags.
6. Reels.
7. Echoes and highlights.
8. Radar search/explore.
9. Signals and Whispers (socket.io).
10. Settings, safety, admin.
11. Motion polish, accessibility, performance, Playwright flows, seed script, README with architecture diagram, Docker, deploy guide.

## Definition of done (every phase)
Works with two real accounts; authorization tests include a "other user is refused" case; mobile + both themes checked; no console errors or warnings; lint, tests and build pass.

Start now with Phase 0 only.
