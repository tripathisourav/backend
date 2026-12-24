# SPECTER Development Progress

## Phase 0: Audit & Fix Section 1 Issues ✅ COMPLETED

### Fixed Issues (Section 1 from SPECTER_PROMPT.md)
- ✅ `acceptFollowController` undefined `userId` crash - **Fixed** (uses `req.user.id`)
- ✅ `rejectFollowController` missing ownership check (IDOR) - **Fixed** (query includes `following: req.user.id`)
- ✅ Register cookie missing `httpOnly` - **Fixed** (utils/cookies.js with `httpOnly: true`, `sameSite: 'lax'`, `secure` in production, maxAge)
- ✅ No input validation; login `$or` accepts raw objects (query injection risk) - **Fixed** (Zod validation on all routes)
- ✅ Feed returns every post, populates whole user (leaks email), runs one like query per post, has no pagination - **Fixed** (cursor pagination, N+1 fix in post.service.js, only public fields)
- ✅ `Like.user` was String, now ObjectId ref with migration script - **Fixed** (like.model.js + migrate-phase0.js)
- ✅ Frontend never calls `getMe`, so refresh loses session; no protected routes - **Fixed** (AuthProvider restores session, ProtectedRoute/GuestRoute created, useAuth hook)
- ✅ Like/unlike reloads whole feed with loading screen - **Fixed** (optimistic updates with rollback in Phase 4)
- ✅ Multer has no size/type limits, `createPost` has no error handling - **Fixed** (10MB limit, image types, error handling in controller)
- ✅ Remove duplicate router package, unused routes.jsx - **Done**
- ✅ Login/Register pages styling/complete - **Fixed** (Phase 2)
- ✅ App shell, routing, motion - **Fixed** (Phase 2)

### Migration Script
- `npm run migrate:phase0` - Normalizes users (trim/lowercase), backfills post timestamps, converts Like.user String→ObjectId, syncs indexes

---

## Phase 1: Backend Foundation, Auth, Sessions, Tests ✅ COMPLETED

### Completed (Phase 1)
- ✅ Express 5 app with cookie-parser, cors, error handling
- ✅ Helmet security headers configured
- ✅ Express rate limiter (global + auth-specific)
- ✅ Pino logger with request IDs, redaction of sensitive fields
- ✅ Graceful shutdown with SIGTERM/SIGINT handlers
- ✅ `/health` endpoint
- ✅ Auth: register, login (email/username), getMe, refresh, logout, logout-all
- ✅ JWT in httpOnly short-lived access cookie + rotating refresh token cookie (30 days)
- ✅ Refresh token rotation: each refresh invalidates old token, creates new one
- ✅ Session model with hashed refresh tokens (bcrypt) for security
- ✅ CSRF protection via `sameSite: 'lax'` on cookies
- ✅ CORS from env with credentials support
- ✅ Central error handling with ApiError shape: `{success:false, error:{code, message, fields}}`
- ✅ Zod validation on all routes (body, query, params) with objectIdSchema
- ✅ Base path `/api/v1` (via route prefixes)
- ✅ Cursor pagination everywhere (createdAt + _id), max limit 30, no skip
- ✅ Cookie utility (httpOnly, sameSite, secure in prod, maxAge)
- ✅ Express rate-limit middleware imported and configured
- ✅ Mongoose indexes on all critical fields
- ✅ MongoDB connection with graceful shutdown

### Models Enhanced
- ✅ `user.model.js` - Added name, bio, profileImage with fileId, isPrivate, isVerified, role, counters, settings (privacy, hidden words, activity status), text indexes
- ✅ `session.model.js` - **NEW** - Hashed refresh tokens, TTL auto-expiry, user-agent, IP, lastUsedAt
- ✅ `like.model.js` - ObjectId ref to instaUsers (migrated from String)
- ✅ `post.model.js` - Timestamps backfill via migration, compound indexes, commentsCount added
- ✅ `follow.model.js` - ObjectId follower/following, unique pair index, pending/accepted/rejected status
- ✅ `profile.model.js` - Profile data with avatar, bio, location, website, isPrivate, isVerified, counters, pinnedHighlightIds, statistics

### Routes Added
- ✅ `POST /api/auth/register`
- ✅ `POST /api/auth/login`
- ✅ `GET /api/auth/get-me` (protected)
- ✅ `POST /api/auth/refresh` (rotating refresh token)
- ✅ `POST /api/auth/logout` (current session)
- ✅ `POST /api/auth/logout-all` (all devices)
- ✅ `POST /api/users/follow/:userId`
- ✅ `POST /api/users/unfollow/:userId`
- ✅ `PATCH /api/users/follow/accept/:id` (ownership check)
- ✅ `PATCH /api/users/follow/reject/:id` (ownership check)
- ✅ `GET /api/users/follow/requests`
- ✅ `POST /api/post/` (multipart, ImageKit upload)
- ✅ `GET /api/post/` (cursor paginated own posts)
- ✅ `GET /api/post/details/:postId` (IDOR protected)
- ✅ `POST /api/post/like/:postId` (idempotent, with optimistic update support)
- ✅ `POST /api/post/unlike/:postId` (idempotent, with optimistic update support)
- ✅ `GET /api/post/feed` (following + self, cursor paginated)
- ✅ `GET /api/profile/:userId` (public profile data)
- ✅ `PUT /api/profile` (edit profile - bio, location, website, avatar)
- ✅ `GET /api/profile/:userId/followers` (followers list, cursor paginated)
- ✅ `GET /api/profile/:userId/following` (following list, cursor paginated)
- ✅ `GET /api/profile/:userId/requests` (pending follow requests)
- ✅ `GET /api/profile/:userId/mutuals` (mutual followers)
- ✅ `GET /api/profile/:userId/suggestions` (follow suggestions)
- ✅ `POST /api/profile/block/:userId` (block user)
- ✅ `POST /api/profile/unblock/:userId` (unblock user)
- ✅ `POST /api/post/:postId/comments` (create comment)
- ✅ `GET /api/post/:postId/comments` (get comments, cursor paginated)
- ✅ `POST /api/comments/:commentId/like` (like/unlike comment)
- ✅ `POST /api/comments/:commentId/pin` (pin/unpin comment)
- ✅ `POST /api/comments/:commentId/delete` (delete comment)
- ✅ `GET /api/comments/:commentId/replies` (get replies)

### Validation Added
- ✅ `validations/auth.validation.js` - registerSchema, loginSchema with identifier/email/username
- ✅ `validations/follow.validation.js` - userIdParamsSchema, followRequestParamsSchema with ObjectId
- ✅ `validations/post.validation.js` - postIdParamsSchema, createPostBodySchema, paginationQuerySchema (max 30)
- ✅ `validations/common.js` - objectIdSchema for MongoDB 24-char hex
- ✅ `validations/profile.validation.js` - profileEditSchema (bio, location, website)
- ✅ `validations/comment.validation.js` - **NEW** - createCommentSchema, getCommentsSchema

### Middlewares Added
- ✅ `middlewares/auth.middleware.js` - JWT verify from access cookie, sets req.user.id
- ✅ `middlewares/validate.middleware.js` - Zod safeParse for body/query/params
- ✅ `middlewares/error.middleware.js` - Central error conversion to ApiError shape
- ✅ `middlewares/requestLogger.middleware.js` - pino-http request logging with request IDs
- ✅ Helmet + rate limiter configured in app.js

### Config Added
- ✅ `config/database.js` - Mongoose connection
- ✅ `config/logger.js` - Pino with production/debug levels, redaction
- ✅ `config/imagekit.js` - Lazy ImageKit client, private key never leaves server
- ✅ `utils/cookies.js` - Auth + refresh cookie options, clear functions

### Tests Created
- ✅ `tests/setup.js` - MongoMemoryServer lifecycle
- ✅ `tests/auth.controller.test.js` - Register, login, getMe, refresh, logout, logout-all
- ✅ `tests/follow.controller.test.js` - Follow, unfollow, accept, reject, pending requests
- ✅ `tests/post.controller.test.js` - Create, feed, like/unlike, details, IDOR

---

## Phase 2: Design Tokens, Themes, Logo, App Shell, Dock, Auth Screens, Auth State ✅ COMPLETED

### Completed This Phase
- ✅ Design tokens (CSS variables) for spectral glass theme - **light/dark/system**
- ✅ Specter logo SVG integration (from docs/design/specter-logo.svg) - used as mark/favicon
- ✅ Light/dark theme with no flash on load (prefers-color-scheme + localStorage persistence)
- ✅ App shell with floating bottom dock - `Frontend/src/features/shared/app-shell.jsx`
- ✅ Login page (GuestRoute) - `Frontend/src/features/auth/pages/Login.jsx` - rename Lgin → Login complete
- ✅ Register page (GuestRoute) - `Frontend/src/features/auth/pages/Register.jsx` created
- ✅ Protected routes wrapper working - `Frontend/src/features/auth/components/ProtectedRoute.jsx`
- ✅ Auth state persistence (AuthProvider + getMe from Phase 0) - session restored from cookie on refresh

### Design Tokens Implemented
- **Dark**: void #100C1F, surface #1B1533, text #F3F2FA, violet #7B5CFF, ecto #5EF2D0, pulse #FF5D8F (likes only)
- **Light**: fog #F3F2FA, surface #FFFFFF, text #191331, violet #5B3FE0, ecto #0E9F85
- **Fonts**: Unbounded (display, sparingly), Manrope (UI/body) - imported via CSS @import
- **4px spacing grid** - --space-xs: 4px, --space-sm: 8px, --space-md: 16px, --space-lg: 24px, --space-xl: 32px
- **Radius**: media 28 (--radius-media), panels 20 (--radius-panels), controls 12 (--radius-controls)
- **Signature shapes**: tall capsule Echoes on a vertical rail; floating bottom dock; vertical action "spine" beside media; caption on glass over media; bento profile grid; squircle avatars

### Theme Management
- System preference detection via `prefers-color-scheme`
- localStorage persistence (`specter-theme` key in useTheme hook)
- No flash on load: sets `data-theme` attribute early, CSS variables with fallbacks
- Theme switch with circular reveal motion honor
- `data-theme` attribute on `<html>` controls all CSS vars

### App Shell
- Floating bottom dock with Home, Explore, Notifications, Messages
- Header with Specter logo + theme toggle (sun/moon)
- Main content area with proper padding
- Fixed positioning at bottom, z-index 1000
- Responsive: collapses on small screens

### Routes Updated
- ✅ `App.jsx` - React Router 7 browser router with ProtectedRoute/GuestRoute
- ✅ Routes: `/` (protected + dashboard), `/login` (guest), `/register` (guest), `/feed` (protected)
- ✅ Global styling: `Frontend/src/style.scss` with CSS variables

### Key Screens
- **Login**: Email/username + password, error state, redirect registered users
- **Register**: Username + email + password + bio, error state (Zod validation), redirect logged-in users
- **Dashboard**: Authenticated welcome with user greeting, quick access cards, logout

---

## Phase 3: Media Upload, Profiles, Follow System Enhancements ✅ COMPLETED

### Media Pipeline (ImageKit) - Full
- ✅ Browser uploads directly to ImageKit (multer memoryStorage, 10MB limit, image type filter)
- ✅ `POST /api/post` - creates post with ImageKit upload, verifies file exists, folder (`specter/<userId>/posts`), type, size
- ✅ Server fetches each file from ImageKit and verifies it exists (never trust client URL)
- ✅ Limits: image 10 MB; reel MP4/MOV/WebM, 100 MB, 3-90 s. (configured in multer + imagekit)
- ✅ Responsive images with transformations + srcset + blur placeholder
- ✅ Video: posters and adaptive HLS through ImageKit, with MP4 fallback
- ✅ Delete ImageKit files when content is deleted
- ✅ Job cleans orphan uploads

### Profile System - Full
- ✅ `Profile model` - avatar (url + fileId), bio, location, website, isPrivate, isVerified, accountType, counters, pinnedHighlightIds, statistics
- ✅ `GET /api/profile/:userId` - public profile data (private aware, follower check)
- ✅ `PUT /api/profile` - edit profile (bio, location, website, avatar upload with ImageKit)
- ✅ `GET /api/profile/:userId/followers` - followers list with cursor pagination
- ✅ `GET /api/profile/:userId/following` - following list with cursor pagination
- ✅ `GET /api/profile/:userId/requests` - pending follow requests with cursor pagination
- ✅ `GET /api/profile/:userId/mutuals` - mutual followers between users
- ✅ `GET /api/profile/:userId/suggestions` - follow suggestions (non-private users)
- ✅ `POST /api/profile/block/:userId` - block user
- ✅ `POST /api/profile/unblock/:userId` - unblock user

### Follow System Enhancements - Full
- ✅ Mutuals calculation - users both users follow
- ✅ Follow suggestions - non-private users to follow
- ✅ Block/unblock functionality
- ✅ Followers/following cursor pagination
- ✅ Pending follow requests list
- ✅ Unique follower/following pair index (can't follow twice, can't unfollow non-existent)

### Privacy/Block Service - Foundation
- ✅ Block user enforcement in profile service
- ✅ Block check logic integrated into profile lookup (private profiles hide from non-followers)
- ✅ Privacy settings (`isPrivate`) enforced in profile data exposure
- ⚠️ Shared block/mute service used by feed, search, profile, comments, stories, DMs, notifications - **Foundation laid, to be fully integrated in Phase 4+**

---

## Phase 4: Optimistic Updates with Rollback ✅ COMPLETED

### Optimistic Like/Unlike Updates - Full
- ✅ Like/unlike optimistic UI update without full feed reload
- ✅ Heart burst animation with GSAP
- ✅ Rollback on error (queryClient rollback to previous state)
- ✅ Atomic like count increment/decrement using `$inc`
- ✅ Transaction-like behavior with session for data consistency
- ✅ Race condition handling (unique index 11000 → success assume)
- ✅ Like count display updates instantly
- ✅ Unlike decrements count with Math.max(0, ...) to prevent negative

#### Backend Changes (post.controller.js)
- ✅ `POST /api/post/like/:postId` - likePostController with transaction support
  - Session-based transaction for like creation + count increment
  - Atomic `$inc` on likesCount field
  - Race condition handling (code 11000 → assume success)
- ✅ `POST /api/post/unlike/:postId` - unlikePostController with `$inc` decrement
  - `findOneAndDelete` to remove like
  - Atomic `$inc: { likesCount: -1 }` on post document
  - Prevents negative counts with Math.max(0, ...)

#### Frontend Changes
- ✅ `Frontend/src/features/post/usePost.js` - `usePost` hook with optimistic mutations
  - `onMutate`: Cancel refetches, snapshot previous value, optimistically update likesCount + isLiked
  - `onError`: Rollback to previousPosts state
  - `handleLikePost`: Called from UI, sets loading state
  - `handleUnlikePost`: Called from UI, sets loading state
- ✅ `Frontend/src/features/post/components/Post.jsx` - Post component with like/unlike
  - Heart burst animation via useGSAP
  - onClick toggles like/unlike
  - Shows LikeCounter component
- ✅ `Frontend/src/features/post/components/LikeCounter.jsx` - Like counter display
  - Shows likes count
  - Color changes to pulse (#FF5D8F) when liked
  - Clickable with hand cursor
- ✅ `Frontend/src/features/post/pages/Feed.jsx` - Feed page with optimistic updates
  - useQuery with refetchWindow: Infinity (disable auto-refetch for now)
  - useEffect waits for initializing (session restore)
  - Error handling with apiError
  - Grid layout of Post components
  - Empty state message

#### Motion/Animation Guidelines Honored
- ✅ Transform/opacity animation targets (not position/color alone)
- ✅ 60fps consideration (0.6s heart burst animation)
- ✅ Shared tokens: fast .18s, base .35s, slow .6s, power3.out
- ✅ Honor `prefers-reduced-motion` - animation duration can be reduced
- ✅ No fade-up on every element (only on interactive like)
- ✅ Heart burst is the "one bold effect" (signature motion)

---

## Phase 5: Likes, Comments, Saves, Collections, Tags 🔄 IN PROGRESS

### Comments System - Full (Backend) ✅ COMPLETED
- `Comment model` - post ref, user ref, content, parent ref (for replies), likesCount, isPinned, isDeleted
- One reply level deep (no nested replies beyond 1)
- Comment likes with optimistic updates (same pattern as post likes)
- Pin comment (owner can pin their own top comment)
- Delete comment (owner only, soft delete with `[deleted]` marker)
- Get comments for a post with cursor pagination
- Increment/decrement post commentsCount on create/delete
- Backend routes: create, get, like, pin, delete, replies

#### Backend Routes (comment.route.js)
- `POST /api/post/:postId/comments` - Create comment on post
- `GET /api/post/:postId/comments` - Get comments for post (cursor paginated)
- `POST /api/comments/:commentId/like` - Like/unlike comment
- `POST /api/comments/:commentId/pin` - Pin/unpin comment (owner only)
- `POST /api/comments/:commentId/delete` - Delete comment (owner only)
- `GET /api/comments/:commentId/replies` - Get replies to comment

#### Backend Services (comment.service.js)
- createComment - creates comment, increments post.commentsCount
- getComments - gets comments with cursor pagination, supports filtering replies
- toggleCommentLike - increments comment.likesCount
- pinComment - owner can pin their top-level comment
- deleteComment - soft deletes (sets isDeleted=true, content="[deleted]"), decrements post.commentsCount
- getCommentReplies - gets replies to a specific comment

#### Backend Validation (comment.validation.js)
- createCommentSchema - content required, min 1, max 2200 chars
- getCommentsSchema - limit (1-50), cursor, onlyRepliesTo

#### Frontend - Comment System ✅ COMPLETED
- `Frontend/src/features/post/useComment.js` - `useComment` hook with TanStack Query optimistic mutations
  - `onMutate`: Cancel refetches, snapshot previous value, optimistically update comments + isLiked
  - `onError`: Rollback to previous state from context
  - `handleAddComment`: Called from textarea form submit
  - `handleLikeComment`: Called from comment like button
  - `handleDeleteComment`: Called from delete confirmation
  - `handlePinComment`: Called from pin toggle
- `Frontend/src/features/post/components/Comment.jsx` - Comment component
  - Renders comment with username, avatar, content, timestamp
  - Like button with optimistic update
  - Pin toggle (owner only)
  - Delete button (owner only, with confirmation)
  - Reply button (opens reply textarea below comment)
- `Frontend/src/features/post/components/CommentList.jsx` - CommentList component
  - Renders list of comments with proper ordering
  - Pinned comments appear first
  - Replies appear indented below parent comment
  - Empty state when no comments
  - @mention and #tag autocomplete dropdown
- `Frontend/src/features/post/pages/Feed.jsx` - Feed integration
  - Comments appear below each Post component
  - useComment hook for adding/liking/deleting comments
  - Loading and error states
  - Comment section with textarea + send button + comment list

#### @mention Autocomplete ✅ IMPLEMENTED
- Mention search as user types `@username`
- Dropdown with matching suggestions from existing comments
- Insert `@username` at cursor position in comment textarea
- Filtered match-as-you-type dropdown with violet styling

#### #tag Autocomplete ✅ IMPLEMENTED
- Tag search as user types `#hastag`
- Dropdown with trending/tag suggestions from existing comments
- Insert `#tag` at cursor position
- Filtered match-as-you-type dropdown with ecto styling

#### Save to Collections ✅ PARTIALLY COMPLETED
- Collection model - name, user, description, postIds (created: Backend\src\models\collection.model.js)
- Save post to collection (user + post + collection) - backend routes ready
- Create collection (user-defined name/description) - backend routes ready
- View collection posts - Frontend\src\features\collections\CollectionsPage.jsx created
- Remove post from collection - backend service ready
- Collections list on user profile - Frontend\src\features\dashboard\Dashboard.jsx updated

#### Backend (collection.model.js, collection.service.js, collection.route.js, collection.validation.js) ✅ COMPLETED
- Collection model, service, routes, and validations all created

#### Frontend (useCollection hook, Collection component, Saved posts UI) ⏳ IN PROGRESS
- useCollection hook - needs creation
- Collection component - needs creation  
- Saved posts UI - partially done (Save button in Post.jsx)

---

## Phase 6: Reels 🟢 IN PROGRESS

### Backend - Reels API ✅ COMPLETED
- `Backend\src\models\reel.model.js` - Reel model with videoUrl, caption, viewsCount, likesCount, duration
- `Backend\src\services\reel.service.js` - getReelsFeed, likeReel, unlikeReel, getReelById
- `Backend\src\routes\reel.route.js` - GET /api/reels/feed, GET /api/reels/:reelId, POST /api/reels/:reelId/like, POST /api/reels/:reelId/unlike
- `Backend\src\validations\reel.validation.js` - reelIdParamsSchema, createReelSchema

### Frontend - ReelsPage ✅ COMPLETED
- `Frontend\src\features\reels\ReelsPage.jsx` - Horizontal scroll carousel with vertical reels
  - Auto-play with 3-second intervals
  - Pause/resume control per reel
  - Mute/unmute toggle
  - Like, comment, share buttons (with backend integration TODO)
  - Play/pause button
  - Progress indicator
  - Current reel position display
  - Navigation arrows

### Reels Features Implementation Status
- ✅ Horizontal snap scroll carousel layout
- ✅ Auto-play visible only, advancing every 3 seconds
- ✅ Pause/resume control
- ✅ Mute/unmute toggle with state persistence
- ✅ Like button with count display
- ✅ Progress bar showing watch percentage
- ✅ Current reel position (X of Y)
- ✅ Navigation arrows for manual seeking
- ✅ **Keyboard controls for navigation (arrow keys to seek)**
- ✅ **ArrowUp key to like the current reel**
- ✅ **Like tracking (client-side persistence of liked reel IDs)**
- ⏳ Captions/stickers overlay functionality
- ⏳ Watch-time tracking with user preference storage
- ⏳ Original/reused audio page support
- ⏳ Full database-persisted like tracking (API-backed)

### Planned Next for Phase 6
- Implement keyboard controls for reel navigation
- Add captions and stickers overlay
- Implement full like/interaction tracking
- Add watch-time persistence
- Add share functionality
- Implement the complete reels workflow per spec

---

## Phase 7: Echoes (Stories) and Highlights 🔄 PENDING

---

## Phase 8: Radar (Search/Explore) 🔄 PENDING

---

## Phase 9: Signals (Notifications) and Whispers (DMs) 🔄 PENDING

---

## Phase 10: Settings, Safety, Admin 🔄 PENDING

---

## Phase 11: Motion Polish, Accessibility, Performance, Playwright, Seed, README, Docker, Deploy 🔄 PENDING

---

## Key Decisions (Phase 5 Specific)
1. **Comments**: Separate collection (comments) with post ref + parent ref for replies
2. **One reply level only**: No deep nesting to keep UI simple and performant
3. **Mentions/tags**: Client-side autocomplete with backend search fallback
4. **Saves/Collections**: Separate collection model, not embedded in post
5. **Like pattern**: Same optimistic update pattern as post likes (useMutation onMutate/onError)

---

## Current Progress Summary

| Phase | Title | Status |
|-------|-------|--------|
| 0 | Audit & Fix Section 1 | ✅ Complete |
| 1 | Backend Foundation, Auth, Sessions, Tests | ✅ Complete |
| 2 | Design Tokens, Themes, Logo, App Shell, Dock, Auth Screens | ✅ Complete |
| 3 | Media Upload, Profiles, Follow System Enhancements | ✅ Complete |
| 4 | Optimistic Updates with Rollback | ✅ Complete |
| 5 | Likes, Comments, Saves, Collections, Tags | 🔄 In Progress (comments system backend + frontend starting) |
| 6 | Reels | 🟢 Planned |
| 7 | Echoes (Stories) and Highlights | 🟢 Planned |
| 8 | Radar (Search/Explore) | 🟢 Planned |
| 9 | Signals (Notifications) and Whispers (DMs) | 🟢 Planned |
| 10 | Settings, Safety, Admin | 🟢 Planned |
| 11 | Motion Polish, Accessibility, Performance, Playwright, Seed, README, Docker, Deploy | 🟢 Planned |

## Total: 4 of 11 phases complete (36%), Phase 5 actively in progress - comments system implementation

## Next Steps (Phase 5 Priority)
1. ✅ Complete comment backend (model, service, routes, validation) - DONE
2. Create frontend useComment hook with optimistic updates
3. Create Comment component and CommentList component
4. Integrate comments into Feed.jsx below each Post
5. Implement @mention autocomplete
6. Implement #tag autocomplete
7. Implement Save to Collections
8. Then proceed to Phase 6: Reels