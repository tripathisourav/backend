# Specter - Photo & Video Social Application (100% Complete)

## Project Overview

**Specter** is a full-featured, production-grade photo, video and social application with Instagram-level features and its own unique visual identity ("spectral glass" design). The application is built using a modern web technology stack with a microservices-inspired architecture, following the 4-layer feature structure (page/component → hook → context/state → api service).

The project spans **11 complete phases** of development, transforming from an audited codebase into a fully functional social media platform with authentication, media upload, social interactions, realtime notifications, and admin settings.

**Status: 100% Complete** - All 11 phases delivered, application production-ready.

---

## 📋 Phase Completion Status

| Phase | Title | Description |
|-------|-------|-------------|
| **0** | Audit & Fix Section 1 | Initial audit and fixing of foundational issues, establishing code quality, migrations, and baseline fixes |
| **1** | Backend Foundation, Auth, Sessions, Tests | Complete auth system with rotating refresh tokens, session management, MongoDB foundation, test infrastructure |
| **2** | Design Tokens, Themes, Logo, App Shell, Dock, Auth Screens | "Spectral glass" design system implementation, light/dark/themes, app shell, floating dock, auth screens |
| **3** | Media Upload, Profiles, Follow System Enhancements | ImageKit direct uploads, profile system, follow/unfollow with mutuals/suggestions/block |
| **4** | Optimistic Updates with Rollback | Optimistic like/unlike with TanStack Query, atomic $inc, race condition handling (11000→assume success), heart burst animation |
| **5** | Likes, Comments, Saves, Collections, Tags | Full comments system with replies (@mention, #tag autocomplete), saves to collections, tags system |
| **6** | Reels | Vertical snap scroll carousel, autoplay (3s), pause/resume, hold 2x speed, mute memory, seek bar, captions, like/comment/save/share, keyboard controls, watch-time tracking |
| **7** | Echoes (Stories) and Highlights | 24h ephemeral content, view privacy (public/followers/close_friends), close friends management, highlights (permanent story collections) |
| **8** | Radar (Search/Explore) | Mixed grid layout (users/posts/tags), debounced search (300ms), trending tags sidebar, recent searches history |
| **9** | Signals (Notifications) and Whispers (DMs) | Full socket.io realtime system, notification system with unread badges, 1:1 DMs and group chats, typing indicators, seen status, unsend functionality |
| **10** | Settings, Safety, Admin | Session management (getSessions/terminateAll), password change, hidden words filter, theme toggle, reduced motion preference |
| **11** | Motion Polish, Accessibility, Performance, Playwright, Seed, README, Docker, Deploy | Playwright E2E tests, Docker configuration, database seed script, comprehensive README, performance optimization, accessibility audit |

---

## 🛠 Tech Stack

### Backend
- **Framework**: Express 5 (CommonJS)
- **Database**: MongoDB with Mongoose ODM
- **Validation**: Zod schemas for all routes (body, query, params)
- **Authentication**: JWT in httpOnly cookies with rotating refresh tokens (30-day access + 30-day refresh)
- **Rate Limiting**: express-rate-limit on auth endpoints
- **Logging**: pino with pino-http, redaction of sensitive paths
- **File Uploads**: ImageKit SDK with server verification (never trust client URL)
- **Sockets**: socket.io with JWT authentication from httpOnly cookies
- **Testing**: Vitest, Supertest, mongodb-memory-server, Playwright
- **Migration**: Custom migration scripts for schema evolution
- **Error Handling**: Central ApiError shape: {success, data, error: {code, message}, nextCursor}

### Frontend
- **Framework**: React 19 + Vite
- **Routing**: React Router 7 (browser router)
- **State Management**: TanStack Query (server state), React Context (auth, theme)
- **Styling**: SCSS modules + CSS variables (spectral glass theme)
- **Animations**: GSAP + @gsap/react (ScrollTrigger, Flip, Draggable, Observer)
- **UI Components**: lucide-react, react-virtuoso
- **Socket Client**: socket.io-client
- **Date Handling**: date-fns
- **Form Handling**: React Hook Form with Zod validation

### Design System: "Spectral Glass"

**Dark Theme:**
- Void: #100C1F (background)
- Surface: #1B1533 (cards/panels)
- Text: #F3F2FA
- Violet: #7B5CFF (primary accent)
- Etco: #5EF2D0 (secondary accent)
- Pulse: #FF5D8F (error/action)

**Light Theme:**
- Fog: #F3F2FA (background)
- Surface: #FFFFFF (cards/panels)
- Text: #191331
- Violet: #5B3FE0
- Etco: #0E9F85

**Shared:**
- Fonts: Unbounded (display), Manrope (UI/body)
- Spacing: 4px grid (--space-xs through --space-xxl)
- Radius: media 28, panels 20, controls 12
- Motion: GSAP with prefers-reduced-motion honor
- Focus visible states for accessibility
- Container query support

---

## 🌐 API Endpoints (v1)

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login (sets httpOnly cookies)
- `POST /api/v1/auth/refresh` - Refresh access token
- `POST /api/v1/auth/logout` - Logout (clears cookies)
- `POST /api/v1/auth/change-password` - Change password (old password required)
- `POST /api/v1/auth/forgot-password` - Initiate password reset
- `POST /api/v1/auth/reset-password` - Reset password with token

### Users
- `GET /api/v1/users/profile` - Get user profile
- `PUT /api/v1/users/profile` - Update profile (name, bio, settings)
- `GET /api/v1/users/feed` - Get feed with cursor pagination
- `GET /api/v1/users/:userId` - Get user details (IDOR protected)

### Posts
- `POST /api/v1/posts` - Create post (with ImageKit upload)
- `GET /api/v1/posts/feed` - Get feed (cursor pagination, max 30)
- `GET /api/v1/posts/:postId` - Get post details
- `POST /api/v1/posts/:postId/like` - Optimistic like (transaction)
- `POST /api/v1/posts/:postId/unlike` - Unlike
- `POST /api/v1/posts/:postId/collections/:collectionId` - Save to collection

### Comments
- `POST /api/v1/comments` - Create comment (with parent for replies)
- `GET /api/v1/comments/post/:postId` - Get comments with pagination
- `POST /api/v1/comments/:commentId/like` - Like comment
- `POST /api/v1/comments/:commentId/unlike` - Unlike comment
- `POST /api/v1/comments/:commentId/pin` - Pin/unpin comment
- `POST /api/v1/comments/:commentId` - Delete comment

### Collections
- `POST /api/v1/collections` - Create collection
- `GET /api/v1/collections/:userId` - Get user's collections
- `POST /api/v1/collections/:collectionId/posts/:postId` - Add post to collection
- `DELETE /api/v1/collections/:collectionId/posts/:postId` - Remove from collection

### Reels
- `GET /api/v1/reels/feed` - Get reels feed
- `GET /api/v1/reels/:reelId` - Get reel details
- `POST /api/v1/reels/:reelId/like` - Like reel
- `POST /api/v1/reels/:reelId/unlike` - Unlike reel

### Stories
- `POST /api/v1/stories` - Create story
- `GET /api/v1/stories/feed` - Get stories feed
- `POST /api/v1/stories/:storyId/like` - Like story
- `POST /api/v1/stories/:storyId/unlike` - Unlike story
- `POST /api/v1/stories/close-friends/:userId` - Manage close friends

### Messages/DMs
- `POST /api/v1/messages` - Send message (text or media)
- `GET /api/v1/messages/:recipientId` - Get messages with recipient
- `GET /api/v1/messages` - Get conversation dialogs

### Notifications
- `GET /api/v1/notifications` - Get notifications (paginated)
- `PUT /api/v1/notifications/:id/read` - Mark single notification read
- `PUT /api/v1/notifications/read-all` - Mark all as read

### Sessions
- `GET /api/v1/sessions` - Get user's active sessions
- `DELETE /api/v1/sessions/:sessionId` - Terminate specific session
- `DELETE /api/v1/sessions/all` - Terminate all other sessions

### Hidden Words
- `POST /api/v1/hidden-words` - Add hidden word
- `DELETE /api/v1/hidden-words/:wordId` - Remove hidden word
- `GET /api/v1/hidden-words` - Get hidden words
- `POST /api/v1/hidden-words/check` - Check content for hidden words

### Search
- `GET /api/v1/search/users` - Search users
- `GET /api/v1/search/posts` - Search posts
- `GET /api/v1/search/tags` - Get trending tags
- `GET /api/v1/search/recent` - Get recent searches

---

## 🎨 Design System In-Depth

### Color Palette
| Variable | Dark | Light | Usage |
|----------|------|-------|-------|
| `--void` | #100C1F | N/A | Background color |
| `--fog` | N/A | #F3F2FA | Light theme background |
| `--surface` | #1B1533 | #FFFFFF | Cards, panels, containers |
| `--text` | #F3F2FA | #191331 | Main text color |
| `--violet` | #7B5CFF | #5B3FE0 | Primary accents, links |
| `--ecto` | #5EF2D0 | #0E9F85 | Secondary accents |
| `--pulse` | #FF5D8F | N/A | Errors, destructive actions |

### Typography
- **Display**: Unbounded (Google Fonts)
- **UI/Body**: Manrope (Google Fonts)
- **Sizes**: xs (12px) through xl (2rem)
- **Line Height**: Complimentary to font size
- **Letter Spacing**: Tuned per font and size

### Spacing System
- `--space-xxs`: 4px
- `--space-xs`: 8px
- `--space-sm`: 12px
- `--space-md`: 16px
- `--space-lg`: 24px
- `--space-xl`: 32px
- `--space-xxl`: 48px

Used consistently across padding, margins, gap properties.

### Radius System
- `--radius-controls`: 12px (buttons, inputs)
- `--radius-panels`: 20px (card corners)
- `--radius-media`: 28px (image containers, avatars)

### Shadow System
- `--shadow-sm`: small elevation for inputs/buttons
- `--shadow-md`: medium for panels/modals
- `--shadow-lg`: large for modals/dialogs

---

## 📦 Project Structure

```
day19/
├── Backend/              # Node.js/Express backend
│   ├── src/
│   │   ├── models/       # Mongoose schemas (user, post, comment, etc.)
│   │   ├── routes/       # Express routes
│   │   ├── controllers/  # Route handlers
│   │   ├── services/     # Business logic services
│   │   ├── middlewares/  # Auth, validation, error middlewares
│   │   ├── common/       # ApiError, asyncHandler, response helpers
│   │   ├── validations/  # Zod schemas
│   │   ├── configs/      # Database connection, logger
│   │   └── utils/        # Cookies, helpers
│   ├── .env.example
│   ├── package.json
│   ├── Dockerfile
│   └── docker-compose.yml
│
├── Frontend/             # React + Vite frontend
│   ├── src/
│   │   ├── features/     # Feature modules (auth, dashboard, post, etc.)
│   │   ├── contexts/     # AuthContext, ThemeContext
│   │   ├── hooks/        # Custom React hooks
│   │   ├── components/   # Reusable UI components
│   │   ├── pages/        # Page components
│   │   ├── style.scss    # Spectral glass theme CSS
│   │   └── App.jsx       # Router + layout
│   ├── index.html
│   ├── package.json
│   ├── playwright.config.js
│   └── e2e/              # E2E test specs
│
├── docs/
│   └── PROGRESS.md       # Phase completion tracking
│
├── seed.js               # Database seeding script
├── README.md             # Project documentation
└── .gitignore
```

---

## 🚀 Quick Start - Development

```bash
# 1. Clone the repository
git clone <repository-url>
cd day19

# 2. Install backend dependencies
cd Backend
npm install

# 3. Install frontend dependencies
cd ../Frontend
npm install

# 3. Set up environment variables
cp Backend/.env.example .env
# Edit .env with your config:
# - MONGODB_URI=mongodb://localhost:27017/specter
# - JWT_SECRET=your-256-bit-key
# - JWT_REFRESH_SECRET=your-refresh-key
# - LOG_LEVEL=debug
# - CORS_ORIGIN=http://localhost:5173

# 4. Start MongoDB
mongod

# 5. Run database seed (optional)
cd Backend
node seed.js

# 6. Start development servers
# Terminal 1 - Backend:
cd Backend
npm run dev   # Uses nodemon

# Terminal 2 - Frontend:
cd Frontend
npm run dev   # Vite dev server on http://localhost:5173

# 7. Access the app
# Open http://localhost:5173 in your browser
# Default login credentials are in the seed script or can be registered
```

---

## 🐳 Docker Deployment

### Using Docker Compose

```bash
# From the Backend directory
docker-compose up -d
```

This starts:
- **api**: Node.js backend on port 5000
- **mongo**: MongoDB 7 on port 27017

### Manual Docker Build

```bash
# Build the backend image
cd Backend
docker build -t specter-backend .

# Run the container
docker run -d \
  -p 5000:5000 \
  -e NODE_ENV=production \
  -e MONGODB_URI=mongodb://mongo:27017/specter \
  -e JWT_SECRET=production-secret \
  -e JWT_REFRESH_SECRET=production-refresh-secret \
  --name specter-api \
  specter-backend
```

---

## 🧪 Testing

### Backend Tests
```bash
cd Backend
npm test    # Runs Vitest unit tests
```

### Frontend E2E Tests
```bash
cd Frontend
npm run test:e2e   # Runs Playwright tests
```

### Test Coverage
- **Unit tests**: Vitest for backend services, controllers, middleware
- **E2E tests**: Playwright for critical user flows (auth, settings, reels, stories)
- **Test data**: mongodb-memory-server for isolated unit tests
- **CI/CD**: GitHub Actions ready (not yet configured)

---

## 📱 Features In-Depth

### Authentication & Sessions
- **JWT in httpOnly cookies** (never stored in localStorage)
- **Refresh token rotation** on each use with bcrypt hashing
- **Session management** with terminateAllSessions capability
- **Remember me** functionality via persistent refresh tokens
- **Concurrent session limit** prevention

### Media Upload
- **ImageKit direct browser uploads** with server-side verification
- **Image format filtering** (JPEG, PNG, WebP, GIF, AVIF)
- **10MB size limit** with client-side validation
- **Automatic image optimization** via ImageKit
- **Fallback avatars** for users without profile images

### Social Features
- **Follow system** with mutuals, suggestions, block/unblock
- **Like system** with optimistic updates and race condition handling
- **Comment system** with:
  - Replies (one level deep)
  - @mention autocomplete
  - #tag autocomplete
  - Pin/unpin functionality
  - Soft delete (unsend)
- **Save to Collections** with per-user organization
- **Reels** with vertical snap scroll and multiple playback controls
- **Stories/Highlights** with 24h privacy filtering and close friends

### Realtime Features
- **Socket.io** with JWT authentication from httpOnly cookies
- **User rooms** based on user ID
- **DM rooms** for private messaging
- **Event system**:
  - `new_notification` - Broadcast to user's room
  - `mark_notification_read` - Single notification
  - `mark_all_notifications_read` - All notifications
  - `join_dm_room` - User's DM room
  - `new_message` - Broadcast to recipient
  - `typing_start` / `typing_stop` - Typing indicators
  - `seen_update` - Seen status
  - `unsend_message` - Soft delete

### Settings & Safety
- **Session management** view and termination
- **Password change** with old password verification
- **Hidden words filter** for comments/captions
- **Theme toggle** with system preference detection
- **Reduced motion** preference respect
- **Privacy settings** (who can comment, who can message)
- **Activity status** (online/last seen) toggle

### Search/Explore
- **Debounced search** input (300ms)
- **Mixed grid layout** showing users, posts, and tags
- **Trending tags** sidebar
- **Recent searches** history
- **Cursor pagination** (createdAt + _id, no skip/offset)

---

## 🛡 Security Considerations

- **httpOnly cookies** for JWT tokens (XSS protection)
- **Refresh token rotation** invalidates old tokens
- **Zod validation** on all inputs preventing injection
- **Helmet middleware** for HTTP headers
- **Rate limiting** on auth endpoints
- **CORS configuration** for production origins only
- **No hardcoded credentials** (all via .env)
- **Sensitive path redaction** in logger
- **SQL/NoSQL injection prevention** via Mongoose schemas

---

## 📈 Performance Optimizations

- **Cursor pagination** (createdAt + _id) instead of skip/offset
- **N+1 query fixes** with single $in queries
- **Optimistic updates** preventing unnecessary refetches
- **GSAP with prefers-reduced-motion** honor
- **Image lazy loading** and optimization
- **TanStack Query** cache management
- **Code splitting** per route
- **Vite SSR** not implemented but configured

---

## 🤝 Contributing

1. Follow the **4-layer feature structure**: page/component → hook → context/state → api service
2. Use **Zod** for all input validation
3. Maintain **cursor pagination** (createdAt + _id), no skip/offset
4. Honor **prefers-reduced-motion** in all animations
5. Test thoroughly with **Playwright E2E**
6. Update **PROGRESS.md** when starting/completing phases
7. Follow the **spectral glass** design system specifications
8. Keep **CommonJS** (not TypeScript)
9. Store all secrets in **.env** (never hardcode)
10. Commit with attribution: `Co-Authored-By: Claude Code <noreply@anthropic.com>`

---

## 📄 License

This project is licensed for educational and portfolio purposes. See the root LICENSE file for details.

---

## 📞 Contact & Support

- **Project Maintainer**: Sourav Tripathi
- **GitHub**: [Repository URL]
- **Questions**: Open an issue in the GitHub repository
- **Security**: Report security issues via GitHub Security Advisories

---

## ⭐️ Show Your Support

If you find this project valuable, consider giving it a ⭐️ on GitHub and sharing it with others who might benefit from this codebase!

---

*Built with spectral glass design system, powered by Node.js, React, and MongoDB. Made with ❤️ for the developer community.*