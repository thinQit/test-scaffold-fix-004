# test-scaffold-fix-004

A simple todo list web application with user registration, login (JWT), and CRUD operations for todos. Includes a dashboard view for managing tasks and a minimal REST API with a health endpoint.

## Features
- User registration and login with JWT
- Todo CRUD operations (create, read, update, delete)
- Dashboard view with task stats and grouping
- Profile update flow
- Health check endpoint
- Tailwind CSS styling and accessible components

## Tech Stack
- Next.js 14 (App Router)
- React 18
- TypeScript
- Prisma ORM (SQLite)
- Tailwind CSS
- Jest + Testing Library
- Playwright (E2E)

## Prerequisites
- Node.js 18+
- npm

## Quick Start
```bash
bash install.sh
# or on Windows
./install.ps1
```

Start the dev server:
```bash
npm run dev
```

## Environment Variables
Copy `.env.example` to `.env` and adjust as needed:
- `DATABASE_URL`
- `JWT_SECRET`
- `NEXT_PUBLIC_API_URL`

## Project Structure
```
src/app/                # Next.js app router pages and layouts
src/app/api/            # API route handlers
src/components/         # UI components
src/lib/                # Utilities and helpers
src/providers/          # Context providers
src/types/              # Shared TypeScript types
prisma/                 # Prisma schema and migrations
```

## API Endpoints
- `GET /api/health` — Health check
- `POST /api/register` — Register
- `POST /api/login` — Login
- `GET /api/me` — Profile
- `PUT /api/me` — Update profile
- `GET /api/todos` — List todos
- `POST /api/todos` — Create todo
- `GET /api/todos/:id` — Get todo
- `PUT /api/todos/:id` — Update todo
- `DELETE /api/todos/:id` — Delete todo

## Available Scripts
- `npm run dev` — Start dev server
- `npm run build` — Build (includes Prisma generate)
- `npm run start` — Start production server
- `npm run lint` — Lint
- `npm run test` — Run unit tests
- `npm run test:e2e` — Run Playwright tests

## Testing
- Unit tests: `npm run test`
- E2E tests: `npm run test:e2e`

## Notes
- JWT refresh token strategy is recommended for production deployments.
- SQLite is used for development; swap with a production DB by changing `DATABASE_URL`.
