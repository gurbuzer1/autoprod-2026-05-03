# ContextKit — Full Product Specification

Generated: 2026-05-03

---

## Idea

**Name**: ContextKit

**One-liner**: A developer's personal knowledge base that automatically injects your project rules, architecture decisions, and coding conventions into any AI coding agent — so you never re-explain yourself again.

**Target user**: Solo developer or small-team engineer (2–5 people) who uses agentic coding tools daily (Cursor, Zed, Claude Code, Copilot Workspace) and wastes 30–60 minutes per day pasting the same context snippets, `.cursorrules` files, and architecture notes into every new agent session.

**Core problem**: Every AI coding agent session starts with amnesia. Developers maintain scattered context in `.cursorrules` files, READMEs, Notion pages, and Slack threads — none of it is structured, versioned, or automatically served to agents at the right moment. Re-explaining "we use Zod for validation, never Yup," "this repo uses pnpm workspaces," and "the auth layer lives in `/lib/auth`" consumes the exact cognitive overhead that agentic tools were supposed to eliminate.

**Why now**:
- Zed 1.0 launched April 30, 2026 with multi-agent concurrent sessions
- Context engineering is Gartner's breakout developer capability of 2026
- YC S26 explicitly calls out "Software for Agents" as a top funding priority
- 74% of developers use AI coding assistants daily
- `.cursorrules` community repos have hundreds of thousands of stars — clear demand signal

**Market size**: AI coding tools market $8.14B (2025), growing 48.1% CAGR toward $127B by 2032.

---

## MVP Features

1. **Project Context Capture** — Web UI + CLI (`contextkit push`) to define project rules in structured YAML/Markdown blocks. Each project gets versioned context snapshots.
2. **Universal Agent Injection** — REST endpoint `GET /api/context/:slug` serving formatted, token-optimized context block + one-click copy. Browser extension (post-MVP) auto-injects.
3. **Live Diff Alerts** — GitHub webhook + keyword-based diff analysis flags convention violations and suggests context snapshot updates.

---

## Backend Plan (Final, post-validator corrections)

### Data Model

```sql
TABLE users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clerk_user_id TEXT NOT NULL UNIQUE,
  github_login  TEXT,
  email         TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

TABLE projects (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  slug           TEXT NOT NULL,
  name           TEXT NOT NULL,
  github_repo    TEXT,
  webhook_secret TEXT,
  api_key_hash   TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, slug)
);

TABLE context_blocks (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  category   TEXT NOT NULL CHECK (category IN ('stack','conventions','file-layout','forbidden','naming')),
  content    TEXT NOT NULL,
  position   INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

TABLE context_snapshots (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id    UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  version       INTEGER NOT NULL,
  rendered_text TEXT NOT NULL,
  token_count   INTEGER NOT NULL,
  pushed_via    TEXT NOT NULL CHECK (pushed_via IN ('web', 'cli')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(project_id, version)
);

TABLE webhook_events (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id   UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  github_event TEXT NOT NULL,
  payload      JSONB NOT NULL,
  processed_at TIMESTAMPTZ,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

TABLE diff_alerts (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id       UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  webhook_event_id UUID NOT NULL REFERENCES webhook_events(id),
  violation_text   TEXT NOT NULL,
  suggestion       TEXT,
  resolved         BOOLEAN NOT NULL DEFAULT FALSE,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### API Endpoints

| Method | Path | Auth | Notes |
|--------|------|------|-------|
| POST | /api/auth/sync | Clerk JWT | Upsert user from Clerk |
| GET | /api/projects | Clerk JWT | List user's projects |
| POST | /api/projects | Clerk JWT | Create project |
| GET | /api/projects/:slug | Clerk JWT | Get project + blocks |
| PATCH | /api/projects/:slug | Clerk JWT | Update project |
| DELETE | /api/projects/:slug | Clerk JWT | Delete project |
| POST | /api/projects/:slug/blocks | Clerk JWT | Create context block |
| PATCH | /api/projects/:slug/blocks/:blockId | Clerk JWT | Update block |
| DELETE | /api/projects/:slug/blocks/:blockId | Clerk JWT | Delete block |
| GET | /api/projects/:slug/snapshots | Clerk JWT | List snapshots |
| POST | /api/projects/:slug/snapshots | Clerk JWT | Create snapshot |
| GET | /api/projects/:slug/alerts | Clerk JWT | List alerts |
| PATCH | /api/projects/:slug/alerts/:alertId | Clerk JWT | Resolve alert (`{resolved: true}`) |
| POST | /api/projects/:slug/github-webhook | Clerk JWT | Register GitHub webhook via Octokit |
| GET | /api/context/:slug | API key header | Public injection endpoint |
| POST | /api/webhooks/github/:slug | HMAC verify | GitHub push event receiver |
| POST | /api/cli/token | Clerk JWT | Issue CLI bearer token |

### Key Tech Decisions (post-validator)
- `js-tiktoken` (not `tiktoken/lite`) — pure JS, no WASM issues
- `drizzle-orm/neon-http` with `@neondatabase/serverless` — HTTP transport (no WebSockets)
- `crypto.timingSafeEqual` for webhook HMAC verification
- Upstash Redis + `@upstash/ratelimit` for public endpoint rate limiting
- All API routes explicitly `export const runtime = 'nodejs'` to avoid edge runtime conflicts with Octokit

---

## Frontend Plan (Final, post-validator corrections)

### Pages

| Route | Purpose | Auth |
|-------|---------|------|
| / | Landing page | No |
| /sign-in | Clerk sign-in | No |
| /sign-up | Clerk sign-up | No |
| /dashboard | Project list | Yes |
| /dashboard/projects/new | Create project | Yes |
| /dashboard/projects/[id] | Context editor (uses slug) | Yes |
| /dashboard/projects/[id]/alerts | Convention violations | Yes |

### Key Components
- `ContextBlockList` + `ContextBlock` — display editable blocks per category
- `BlockEditorSheet` — shadcn Sheet drawer with React Hook Form + Zod
- `CopyContextBanner` — one-click copy + public URL display
- `AlertCard` — violation card with "Add to Context" action

### State (corrected)
- All SWR hooks use slug (not UUID id) from URL params via `useParams()`
- All SWR-using components have `'use client'` directive
- `useProject(slug)`, `useAlerts(slug)` — SWR hooks in `lib/hooks.ts`
- Alert PATCH body: `{ resolved: boolean }`

---

## Validator Corrections Applied

1. `tiktoken/lite` → `js-tiktoken`
2. Drizzle driver: `drizzle-orm/neon-http` (HTTP, not WebSocket)
3. Added CRUD endpoints for context blocks (`/api/projects/:slug/blocks`)
4. `useProject(id)` → `useProject(slug)` with slug from `useParams()`
5. Added `POST /api/projects/:slug/github-webhook` for webhook registration
6. HMAC uses `crypto.timingSafeEqual`
7. Rate limiting: Upstash Redis on public endpoint
8. PATCH alert body defined: `{ resolved: boolean }`
9. `'use client'` noted on all SWR hook consumer components
