# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## ATA Employee Management System

A web app at `artifacts/ata-auth` (path `/`) backed by the Express API at `artifacts/api-server` (path `/api`).

- **Auth**: bcrypt-hashed passwords, signed httpOnly session cookie via `cookie-parser` + `SESSION_SECRET`. The first registered user is auto-promoted to `admin`; subsequent self-registrations default to `employee`.
- **Roles**: `admin` and `employee` — enforced server-side and via the `RequireAuth` route guard on the client.
- **Pages**:
  - `/login`, `/register` — public.
  - `/dashboard` — admin sees team stats + today's activity; employees see Time In / Time Out actions and their history.
  - `/employees` (admin) — search + CRUD over the workforce.
  - `/attendance` (admin) — date-filtered list of all attendance records.
  - `/my-attendance` (employee) — personal attendance history.
  - `/settings` (admin) — set the work-day cutoff start (lateness threshold) and end (absence threshold).
- **Attendance status** is computed from the cutoff settings: `present | late | absent | pending`.
- **Schema** in `lib/db/src/schema/index.ts`: `users`, `attendance` (unique per user+date), `settings` (singleton).
