# Oi — AI Research Assistant

> **Oi** is a Perplexity-style AI research assistant with live web search, citations, and multi-model support. Built with a modern "Editorial Obsidian & Ivory" design system.

---

## 🎯 Overview

Oi is a full-stack AI chat application that provides real-time answers with live web citations. It features:

- **Live Web Search** — Powered by Tavily API for up-to-date information
- **Multi-Model Support** — Switch between 5 LLM providers (Gemini, GPT-OSS, SenseNova, Nemotron, Command A)
- **Streaming Responses** — SSE-based token streaming with batched Redux updates
- **Citations & Sources** — Automatic source extraction and display
- **Follow-up Questions** — AI-generated follow-up chips for deeper exploration
- **Chat Management** — Pin, rename, search, delete conversations
- **Authentication** — JWT with HttpOnly cookies, Google OAuth, email verification
- **Modern UI** — Dark theme, responsive, accessible, performant

---

## 🏗 Architecture

```
PerplexityAI/
├── Backend/                    # Node.js/Express 5 API
│   ├── src/
│   │   ├── config/            # Environment, database
│   │   ├── controllers/       # Route handlers (auth, chat)
│   │   ├── middleware/        # Auth, rate limiting, errors
│   │   ├── models/            # Mongoose schemas (User, Chat, Message)
│   │   ├── routes/            # Express routers
│   │   ├── services/
│   │   │   ├── ai/            # AI pipeline (models, agents, tools)
│   │   │   └── mail/          # Resend email service
│   │   ├── sockets/           # Socket.IO (real-time)
│   │   ├── utils/             # SSE, ApiError, asyncHandler
│   │   ├── validators/        # express-validator schemas
│   │   ├── app.js             # Express app setup
│   │   └── server.js          # Entry point
│   └── tests/                 # Node.js native tests
│
├── Frontend/                   # React 19 + Vite SPA
│   ├── src/
│   │   ├── app/               # App shell, router, providers
│   │   ├── components/
│   │   │   ├── brand/         # BulldogLogo, AuroraBackground, ScanPanel
│   │   │   ├── markdown/      # MarkdownRenderer with syntax highlighting
│   │   │   └── ui/            # Button, Card, Modal, Input, Tooltip, etc.
│   │   ├── config/            # Constants
│   │   ├── features/
│   │   │   ├── auth/          # Login, Register, ForgotPassword, hooks
│   │   │   └── chat/          # Dashboard, Composer, MessageItem, Sidebar, hooks
│   │   ├── lib/               # API client, SSE consumer, utilities
│   │   ├── styles/            # tokens.css (design system), animations.css
│   │   ├── main.jsx           # Entry point
│   │   └── index.html
│   └── dist/                  # Production build output
```

---

## 🛠 Tech Stack

### Backend
| Category | Technology |
|----------|------------|
| Runtime | Node.js 20+, Express 5 |
| Database | MongoDB + Mongoose |
| Auth | JWT (HttpOnly cookies), bcryptjs, Google OAuth 2.0 |
| AI/ML | LangChain v1, Google Gemini, Groq, SenseNova, NVIDIA NIM, Cohere |
| Search | Tavily API |
| Email | Resend |
| Real-time | Socket.IO |
| Validation | Zod, express-validator |
| Rate Limiting | express-rate-limit v8 |
| Testing | Node.js native test runner |

### Frontend
| Category | Technology |
|----------|------------|
| Framework | React 19, Vite 8 |
| Routing | React Router 7 |
| State | Redux Toolkit + React-Redux |
| Styling | Tailwind CSS v4 (CSS-first), CSS variables |
| Animation | GSAP 3 + @gsap/react |
| Icons | Lucide React |
| Markdown | react-markdown + rehype-highlight + remark-gfm |
| Notifications | Sonner |
| HTTP | Axios (with cookie support) |
| SSE | Native fetch + TextDecoder |
| Linting | ESLint 10 + React hooks plugin |

---

## ✨ Features

### Chat Experience
- **Streaming SSE** — Token-by-token response with ~20fps batching (rAF)
- **Multi-Model Selector** — Dropdown in composer with 5 models, persisted in localStorage
- **Citations Panel** — Expandable sources with favicon, title, URL, snippet
- **Follow-up Chips** — Vertical list with ↗ action, staggered entrance
- **Message Actions** — Copy, Regenerate, Share (link copy)
- **Markdown Rendering** — Code blocks with copy, tables, blockquotes, syntax highlighting

### Chat Management
- **Sidebar** — Pinned, Today, Previous sections with search
- **Chat Operations** — New, Rename, Pin/Unpin, Delete
- **Empty State** — Centered hero with large composer, category pills, suggested prompts
- **Model Memory** — Per-chat model persistence, restored on load

### Authentication
- **Email/Password** — Register, Login, Logout
- **Email Verification** — Resend verification, token-based verify
- **Password Reset** — Forgot/Reset flow with secure tokens
- **Google OAuth** — One-click sign-in
- **Session** — HttpOnly cookie, auto-refresh, secure flags

### UI/UX
- **Design System** — "Editorial Obsidian & Ivory"
  - Canvas: `#090A0C`, Surface-1: `#0D0F12`, Surface-2: `#13161B`
  - Text: Warm ivory `#F4F3EF`, Muted: `#63666E`
  - Accent: Teal `#5EEAD4`, CTA: Solid ivory
  - Fonts: Inter (UI), Instrument Serif (editorial), JetBrains Mono (code)
- **Animations** — Mount-only GSAP (450ms), CSS transitions, respects `prefers-reduced-motion`
- **Performance** — No backdrop-filter on large surfaces, ref-based GSAP, token batching

---

## 🚀 Getting Started

### Prerequisites
- Node.js 20+
- MongoDB Atlas or local MongoDB
- API Keys (see below)

### Environment Variables

Create `Backend/.env`:

```env
# Database
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/Oi

# Server
PORT=3001
NODE_ENV=development
CLIENT_URL=http://localhost:5173
SERVER_URL=http://localhost:3001

# Auth
JWT_SECRET=your-32-char-secret-minimum
GOOGLE_CLIENT_ID=xxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=xxx
GOOGLE_REFRESH_TOKEN=xxx
GOOGLE_USER=xxx@gmail.com
MAIL_FROM="Oi <onboarding@resend.dev>"

# AI Providers (at least one required)
GEMINI_API_KEY=xxx                    # Google Gemini
GROQ_API_KEY=xxx                      # Groq (GPT-OSS, etc.)
SENSENOVA_API_KEY=xxx                 # SenseNova
NVIDIA_API_KEY=xxx                    # NVIDIA NIM
COHERE_API_KEY=xxx                    # Cohere Command A

# Services
TAVILY_API_KEY=xxx                    # Web search
RESEND_API_KEY=xxx                    # Transactional email
```

### Installation

```bash
# Backend
cd Backend
npm install
npm run dev          # Development with nodemon
# npm start           # Production

# Frontend (separate terminal)
cd Frontend
npm install
npm run dev          # Vite dev server on :5173
npm run build        # Production build to dist/
npm run lint         # ESLint
npm run preview      # Preview production build
```

### API Keys Required

| Service | Purpose | Required |
|---------|---------|----------|
| **Tavily** | Live web search | ✅ Yes |
| **Resend** | Email delivery | ✅ Yes |
| **Gemini** | Default model (fast) | ✅ Yes |
| **Groq** | GPT-OSS 20B | Optional |
| **SenseNova** | Multilingual flash | Optional |
| **NVIDIA NIM** | Nemotron 30B | Optional |
| **Cohere** | Command A | Optional |
| **Google OAuth** | Social login | Optional |

---

## 📡 API Reference

### Base URL
```
Development: http://localhost:3001/api
Production:  https://your-domain.com/api
```

### Authentication
All chat endpoints require `Authorization: Bearer <token>` **or** HttpOnly cookie.

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register new user |
| POST | `/auth/login` | Login (sets HttpOnly cookie) |
| POST | `/auth/logout` | Logout (clears cookie) |
| GET | `/auth/get-me` | Get current user |
| POST | `/auth/forgot-password` | Request reset email |
| POST | `/auth/reset-password` | Reset with token |
| GET | `/auth/verify-email` | Verify email token |
| POST | `/auth/resend-verification` | Resend verification |

### Models
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/models` | List all models with availability |

**Response:**
```json
{
  "success": true,
  "models": [
    {
      "id": "gemini-3.1-flash-lite",
      "label": "Gemini 3.1 Flash Lite",
      "shortLabel": "Gemini Flash",
      "description": "Fast, lightweight general answers",
      "badge": "Fast",
      "supportsTools": true,
      "available": true
    },
    ...
  ],
  "defaultModelId": "gemini-3.1-flash-lite"
}
```

### Chats
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/chats/message` | Non-streaming message (fallback) |
| POST | `/chats/message/stream` | **Streaming SSE** (primary) |
| GET | `/chats` | List chats (paginated, searchable) |
| GET | `/chats/:chatId/messages` | Get messages (paginated) |
| DELETE | `/chats/:chatId` | Delete chat |
| PATCH | `/chats/:chatId` | Rename chat |
| PATCH | `/chats/:chatId/pin` | Toggle pin |

#### Streaming Request
```bash
curl -X POST http://localhost:3001/api/chats/message/stream \
  -H "Content-Type: application/json" \
  -H "Cookie: token=xxx" \
  -d '{"message": "What is quantum computing?", "model": "gemini-3.1-flash-lite"}'
```

#### SSE Events
| Event | Payload |
|-------|---------|
| `meta` | `{ chatId, title, isNewChat, userMessageId, modelId }` |
| `title` | `{ chatId, title }` |
| `token` | `{ content: "chunk" }` |
| `tool` | `{ name: "searchInternet", query: "..." }` |
| `sources` | `{ messageId, sources: [...] }` |
| `followups` | `{ messageId, followups: [...] }` |
| `done` | `{ messageId, userMessageId, chatId, modelId }` |
| `error` | `{ message: "..." }` |

### Health
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Service health check |

---

## 🎨 Design System

### Colors (`tokens.css`)
```css
:root {
  --color-void: #090A0C;           /* Canvas */
  --color-surface-1: #0D0F12;      /* Sidebar */
  --color-surface-2: #13161B;      /* Cards */
  --color-surface-hover: rgba(255,255,255,0.045);
  --color-border-hairline: rgba(255,255,255,0.07);
  --color-border-strong: rgba(255,255,255,0.12);
  --color-text-primary: #F4F3EF;   /* Warm ivory */
  --color-text-secondary: #A1A1AA;
  --color-text-muted: #63666E;
  --color-cta-bg: #F4F3EF;         /* Solid ivory */
  --color-cta-text: #0A0B0D;
  --color-cta-hover: #FFFFFF;
  --color-accent: #5EEAD4;         /* Teal */
  --color-accent-subtle: rgba(94,234,212,0.15);
}
```

### Typography
- **UI**: Inter (300–700)
- **Editorial**: Instrument Serif (italic/bold)
- **Code**: JetBrains Mono (400–600)

### Shadows & Depth
```css
--shadow-card: 
  0 1px 0 0 var(--color-card-inner-highlight) inset,
  0 20px 40px -12px rgba(0,0,0,0.5),
  0 8px 16px -8px rgba(0,0,0,0.3);
```

---

## 🧪 Testing

### Backend
```bash
cd Backend
npm test              # All tests (24 tests)
```

**Test Coverage:**
- Auth flow (email normalization, login validation)
- Chat CRUD (scoping, deletion, messages)
- SSE utilities (formatSse, writer flush)
- AI streaming (tokens, tools, date questions, abort signals)
- Model registry (fallback, availability, factory, caching)

### Frontend
```bash
cd Frontend
npm run lint          # ESLint (0 errors, 0 warnings)
npm run build         # Production build verification
```

---

## 📦 Deployment

### Build
```bash
# Frontend production build
cd Frontend && npm run build
# Output: Frontend/dist/

# Backend serves dist/ in production (see app.js)
```

### Environment
- Set `NODE_ENV=production`
- Use strong `JWT_SECRET` (32+ chars)
- Configure `CLIENT_URL` for CORS
- Use MongoDB Atlas for database
- Secure API keys in platform secrets

### Docker (Example)
```dockerfile
# Backend
FROM node:20-alpine
WORKDIR /app
COPY Backend/package*.json ./
RUN npm ci --omit=dev
COPY Backend/ .
EXPOSE 3001
CMD ["node", "server.js"]

# Frontend (multi-stage)
FROM node:20-alpine AS builder
WORKDIR /app
COPY Frontend/package*.json ./
RUN npm ci
COPY Frontend/ .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
```

---

## 🔧 Development Workflow

### Project Structure Principles
- **Feature-based** — Colocate components, hooks, slices by feature
- **Colocation** — Styles, tests, utilities near their usage
- **Barrel exports** — `index.js` for clean imports

### Code Style
- **ESLint** — Flat config, React hooks, no unused vars
- **Tailwind v4** — CSS-first, `@theme inline`, no config file
- **GSAP** — Ref-based, scope-bound, mount-only animations

### Git
```bash
# Commit format
feat: add multi-model selector
fix: resolve chatId validation error
refactor: extract model factory
test: add model registry tests
```

---

## 🐛 Troubleshooting

### Models Show "Unavailable"
```bash
# 1. Check .env has keys
cat Backend/.env | grep API_KEY

# 2. Restart backend server
cd Backend && npm run dev
```

### "chatId must be a string" Error
- Fixed in frontend: `chatId` omitted for new chats
- Rebuild: `cd Frontend && npm run build`

### SSE Connection Fails
- Verify `CLIENT_URL` matches frontend origin
- Check CORS config in `app.js`
- Ensure no proxy stripping headers

### MongoDB Connection Issues
- Verify `MONGO_URI` format
- Check IP whitelist in Atlas
- Ensure network access

---

## 📄 License

MIT License — See [LICENSE](LICENSE) for details.

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feat/amazing-feature`)
3. Commit changes (`git commit -m 'feat: add amazing feature'`)
4. Push to branch (`git push origin feat/amazing-feature`)
5. Open Pull Request

---

## 🙏 Acknowledgments

- **Perplexity AI** — Product inspiration
- **Linear** — Design system reference
- **LangChain** — AI orchestration
- **Tavily** — Web search API
- **Tailwind CSS** — Utility-first styling
- **GSAP** — Performant animations

---

**Built with ❤️ using Node.js, React, and modern web standards.**