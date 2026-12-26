Project: Specter — social photo/video application (modular monolith)
Backend: Node.js + Express 5 + Mongoose/MongoDB + Zod, CommonJS
Frontend: React 19 + Vite + React Router 7 + TanStack Query + Axios + SCSS, ESM

Status as of 2026-12-25: Substantial skeleton with many working feature paths, but not complete against master specification and not verified as production-ready.

Critical P0 blockers resolved in this session:
- Cookie SameSite/Secure for cross-site production deployment (Vercel + Render)
- Post model media[] support (1-10 items) alongside legacy imgUrl
- Stories API URL consistency (no hardcoded localhost fallbacks)
- Frontend .env.example created
- Reels server-mediated video upload endpoint
- Block enforcement verified across posts, comments, messages, stories, reels, collections, notifications, suggestions

Still incomplete (P1/P2 priorities against SPECTER_PROMPT.md):
- Signed direct-to-ImageKit upload handshake (spec requirement; currently server-mediated multipart)
- Feed engagement/affinity ranking for For You mode
- Complete stories interactions (progress/autoadvance, viewers, replies, polls/questions)
- Complete reels player behavior (vertical snap, only-visible autoplay, offscreen pause, captions, etc.)
- Mute/restrict/report safety tools
- Session/password/account safety controls
- Two-account authorization testing (blocked by MongoMemoryServer EACCES)
- Deployment verification (no live Render/Vercel deployment)

Run commands:
- Frontend: npm run lint, npm run build (both pass)
- Backend: node --check over src/**/*.js passes; npm test blocked by MongoMemoryServer loopback EACCES
- Two-account tests: cannot run in current sandbox; code is structured correctly for two-user auth tests