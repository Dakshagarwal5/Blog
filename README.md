# Rival Blog Platform

A production-grade, secure blog platform built with **NestJS**, **PostgreSQL**, **Prisma ORM**, and **Next.js 15** (App Router).

---

## 🏗️ Architecture

```
Rival/
├── backend/          # NestJS API server
│   ├── prisma/       # Database schema & migrations
│   └── src/
│       ├── common/   # Guards, decorators, filters, interceptors, pipes
│       ├── config/   # App configuration
│       ├── modules/  # Feature modules (auth, users, blogs, likes, comments, public)
│       └── prisma/   # PrismaModule (global)
├── frontend/         # Next.js 15 App Router
│   └── src/
│       ├── app/      # Route groups: (public), (protected), login, register
│       ├── components/ # Reusable UI components
│       └── lib/      # API layer, auth context, types
└── README.md
```

### Key Design Decisions

| Area | Decision | Rationale |
|------|----------|-----------|
| **Auth** | httpOnly cookies + refresh tokens | Prevents XSS token theft. Refresh rotation prevents session hijacking |
| **Pagination** | Cursor-based (not OFFSET) | O(1) performance regardless of page depth — OFFSET degrades at scale |
| **Feed sort** | `recent` + `trending` (viewCount-weighted) | Engagement-driven content surfacing |
| **Slug** | Auto-generated from title with collision suffix | SEO-friendly public URLs |
| **Passwords** | bcrypt (12 rounds) | Industry standard, resistant to brute force |
| **Error handling** | Global exception filter | No stack leaks, structured JSON errors |
| **Rate limiting** | ThrottlerModule (100 req/60s per IP) | Prevents abuse on public endpoints |
| **Logging** | Pino (structured, JSON in prod) | High-performance structured logging |
| **N+1 prevention** | Prisma `select`/`include` + `_count` | Single-query pattern for related data |

---

## 🚀 Setup

### Prerequisites
- Node.js 20+
- PostgreSQL 14+ (or [Neon](https://neon.tech) for cloud)

### Backend

```bash
cd backend
cp .env.example .env    # Edit DATABASE_URL, JWT secrets
npm install
npx prisma migrate dev  # Creates tables
npm run start:dev        # http://localhost:4000
```

### Frontend

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev              # http://localhost:3000
```

---

## 🔐 API Endpoints

### Auth (public)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login, returns httpOnly cookies |
| POST | `/api/auth/refresh` | Refresh access token |
| POST | `/api/auth/logout` | Clear tokens |

### Users (protected)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/me` | Current user profile |

### Blogs (protected)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/blogs` | Create blog |
| GET | `/api/blogs` | List user's blogs |
| GET | `/api/blogs/:id` | Get blog by ID |
| PATCH | `/api/blogs/:id` | Update blog (ownership required) |
| DELETE | `/api/blogs/:id` | Delete blog (ownership required) |

### Likes (protected)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/likes/toggle/:blogId` | Toggle like |
| GET | `/api/likes/status/:blogId` | Check like status |

### Comments (protected)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/comments/:blogId` | Create comment |
| GET | `/api/comments/:blogId` | List comments (paginated) |
| DELETE | `/api/comments/:id` | Delete comment (owner only) |

### Public (no auth)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/public/feed` | Paginated feed (?cursor, ?limit, ?sort) |
| GET | `/api/public/blog/:slug` | Blog detail by slug |

---

## 📊 Creative Feature: Reading Analytics

Each blog tracks:
- **View count** — incremented asynchronously (fire-and-forget) on each page view
- **Estimated read time** — calculated on publish (words / 200 WPM)
- **Trending sort** — feeds sorted by `viewCount desc, createdAt desc`

The dashboard surfaces aggregated analytics (total views, total likes, published count) per author.

**Why this matters**: Engagement metrics drive content quality. Authors see what resonates; readers discover high-quality content through the trending feed.

---

## 📈 Scaling Strategy (1M+ Users)

### Database
- **Read replicas**: Route read-heavy queries (feed, blog detail) to replicas
- **Connection pooling**: PgBouncer or Prisma Accelerate
- **Indexes**: Already in place on `slug`, `authorId`, `createdAt`, `blogId`, `published + createdAt` composite
- **Partitioning**: Partition `blogs` by `createdAt` when table exceeds ~50M rows

### Caching
- **Redis**: Cache feed results (TTL 30s), blog detail (TTL 60s), like counts
- **CDN**: Vercel Edge for static assets, ISR for feed pages
- **HTTP caching**: `Cache-Control` headers on public endpoints

### Horizontal Scaling
- **Backend**: Stateless NestJS servers behind a load balancer (Railway/Render auto-scaling)
- **Frontend**: Vercel Edge — auto-scales globally
- **Database**: Neon auto-scaling with branching for dev/staging

### Background Jobs
- **BullMQ + Redis**: Summary generation, email notifications, analytics aggregation
- **Cron jobs**: Compute trending scores periodically (avoid real-time computation at scale)

### Monitoring
- **Pino** structured logs → Datadog/Grafana
- **Health checks**: `/health` endpoint for load balancer probes
- **APM**: Sentry for error tracking, Prisma metrics for query performance

---

## 🛡️ Security

- No sensitive fields returned (password, refreshToken)
- Proper HTTP status codes (401, 403, 404, 409, 429)
- Unique constraint prevents duplicate likes
- Ownership guard prevents unauthorized edits
- Rate limiting on all endpoints (100 req/60s)
- Input sanitization via class-validator (whitelist + forbidNonWhitelisted)
- httpOnly cookies — immune to XSS
- CORS restricted to frontend origin
- bcrypt 12-round hashing for passwords and refresh tokens

---

## 🚢 Deployment

| Service | Platform | Config |
|---------|----------|--------|
| Backend | Railway / Render | `Dockerfile` provided |
| Frontend | Vercel | Auto-detected Next.js |
| Database | Neon | Serverless PostgreSQL |

### Environment Variables

**Backend** (`.env`):
```
DATABASE_URL=postgresql://...
JWT_SECRET=...
JWT_EXPIRY=15m
JWT_REFRESH_SECRET=...
JWT_REFRESH_EXPIRY=7d
PORT=4000
FRONTEND_URL=https://your-frontend.vercel.app
```

**Frontend** (`.env.local`):
```
NEXT_PUBLIC_API_URL=https://your-backend.railway.app
```

---

## ⚖️ Tradeoffs

| Tradeoff | Decision | Alternative |
|----------|----------|-------------|
| Cursor pagination vs. OFFSET | Cursor — scales to millions | OFFSET is simpler but O(n) at depth |
| httpOnly cookies vs. localStorage | Cookie — XSS-immune | localStorage is simpler but vulnerable |
| Sync summary generation vs. BullMQ | Sync (stubbed) | BullMQ needed for AI summaries at scale |
| Client components vs. RSC | Client for interactive pages | RSC for feed if SSR latency matters |
| Monorepo vs. separate repos | Directory-based mono | Turborepo at team scale |
