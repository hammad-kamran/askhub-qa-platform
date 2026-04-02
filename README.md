# AskHub — Q&A Platform

A full-stack Q&A platform where users can ask questions, post answers, and vote — built with **NestJS**, **React 18**, **Drizzle ORM**, and **TypeScript** following MindHYVE.ai engineering standards.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | NestJS, TypeScript (strict), Drizzle ORM, Passport JWT |
| **Frontend** | React 18, Vite, React Router v6, React Query, Zustand |
| **Database** | PostgreSQL (PGlite for local dev, Azure PostgreSQL for production) |
| **Forms** | react-hook-form + zod |
| **Icons** | lucide-react |
| **API Docs** | Swagger / OpenAPI 3.0 |

## Features

- **Authentication** — Register, login, JWT access + refresh token rotation
- **Questions** — Ask questions, browse with search/sort/filter, cursor-based pagination
- **Answers** — Post answers, accept answers (question author only)
- **Voting** — Upvote/downvote questions and answers with toggle behavior
- **Reputation** — Automatic reputation tracking (+10 upvote, -2 downvote)
- **Multi-tenancy** — Tenant isolation on every query via JWT middleware
- **Audit Logging** — Immutable audit trail for all mutations
- **Compliant Logging** — Structured logs with PII/secret redaction

## Project Structure

```
askhub-qa-platform/
├── backend/                  # NestJS API
│   ├── src/
│   │   ├── auth/             # Register, login, JWT, Passport strategy
│   │   ├── users/            # Profile, reputation
│   │   ├── questions/        # CRUD, pagination, search
│   │   ├── answers/          # Create, accept
│   │   ├── votes/            # Upsert vote, reputation adjustment
│   │   ├── common/           # Logger, audit, guards, decorators, DTOs
│   │   └── database/         # Drizzle schema, PGlite setup, seed
│   ├── drizzle.config.ts
│   └── package.json
│
├── frontend/                 # React SPA
│   ├── src/
│   │   ├── api/              # Typed API client, auth/questions/answers/votes
│   │   ├── components/       # Navbar, Layout, VoteButtons, ProtectedRoute
│   │   ├── features/         # Auth pages, question feed, detail, profile
│   │   ├── routes/           # Centralized paths + router config
│   │   ├── stores/           # Zustand auth store
│   │   └── types/            # Shared TypeScript interfaces
│   └── package.json
│
└── README.md
```

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/v1/auth/register` | No | Register a new user |
| POST | `/api/v1/auth/login` | No | Log in, receive tokens |
| POST | `/api/v1/auth/refresh` | No | Refresh access token |
| GET | `/api/v1/users/me` | Yes | Get current user profile |
| GET | `/api/v1/users/:id` | Yes | Get user by ID |
| PATCH | `/api/v1/users/me` | Yes | Update display name |
| POST | `/api/v1/questions` | Yes | Ask a question |
| GET | `/api/v1/questions` | Yes | List questions (cursor pagination) |
| GET | `/api/v1/questions/:id` | Yes | Get question detail |
| POST | `/api/v1/questions/:id/answers` | Yes | Post an answer |
| GET | `/api/v1/questions/:id/answers` | Yes | Get answers for question |
| PATCH | `/api/v1/answers/:id/accept` | Yes | Accept an answer |
| POST | `/api/v1/votes` | Yes | Vote on question or answer |

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Backend

```bash
cd backend
cp .env.example .env
npm install
npm run start:dev        # Starts on http://localhost:3000
```

The database initializes automatically using PGlite (embedded PostgreSQL) — no Docker or external database needed for local development.

Swagger docs available at: `http://localhost:3000/api/docs`

### Frontend

```bash
cd frontend
npm install
npm run dev              # Starts on http://localhost:5173
```

### Test Accounts

After starting the backend, register via the UI or use the API directly:

```bash
# Register
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@test.com","password":"TestPass123!","displayName":"Alice"}'
```

## Architecture

- **Controller → Service → Repository** pattern on every backend module
- **Multi-tenant isolation** — `tenant_id` on every table, every query
- **Audit logging** — immutable `audit_logs` table, logged on every mutation
- **Compliant logger** — redacts passwords, tokens, PII from all log output
- **Cursor-based pagination** — no offset queries, performant at scale
- **JWT auth** — short-lived access tokens, long-lived refresh tokens with rotation

## License

PROPRIETARY AND CONFIDENTIAL — Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
