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
- **Auth**: JWT with bcryptjs

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── actwise-connect/    # ACTWISE Connect React frontend
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts (single workspace package)
├── pnpm-workspace.yaml     # pnpm workspace
├── tsconfig.base.json      # Shared TS options
├── tsconfig.json           # Root TS project references
└── package.json            # Root package
```

## Application: ACTWISE Connect

A full-stack service marketplace connecting customers with verified service providers.

### Features
- **Bilingual**: Arabic (RTL) and English with language toggle
- **Currency**: Sudanese Pound (SDG)
- **Auth**: JWT-based login/register for clients, providers, and admins
- **Service Categories**: Construction, Technical, Cleaning, Landscaping, Maintenance
- **Service Requests**: Post and browse open requests
- **Bookings**: Schedule and manage bookings
- **Reviews**: Rate and review providers after job completion
- **Messaging**: Direct chat between clients and providers
- **Admin Panel**: Provider approval and user management
- **Logo**: RABT logo at /logo.jpg (public directory)

### Design
- Primary: Orange (#f97316)
- Background: White/Dark
- Accent: Blue
- Brand: ACTWISE Connect with RABT logo

## Database Schema

Tables:
- `users` - User accounts (client/provider/admin roles)
- `providers` - Provider profiles with category, skills, rating
- `service_requests` - Client service requests
- `applications` - Provider applications to service requests
- `bookings` - Scheduled bookings between client and provider
- `reviews` - Post-booking ratings and comments
- `conversations` - Chat conversation threads
- `messages` - Individual chat messages
- `notifications` - System notifications

## Packages

### `artifacts/actwise-connect` (`@workspace/actwise-connect`)

React + Vite frontend at `/` path.

- State: Zustand with persistence (auth + language)
- i18n: Custom translation system in `src/lib/i18n.ts`
- Pages: home, categories, providers, requests, bookings, messages, profile, login, register, admin, not-found
- RTL: Arabic RTL via `document.documentElement.dir`

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes handle all CRUD operations.

- JWT auth middleware in `src/lib/auth.ts`
- Routes: auth, users, providers, services, requests, bookings, reviews, messages, notifications

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL.

### `lib/api-spec` (`@workspace/api-spec`)

OpenAPI 3.1 spec and Orval codegen config.

Run codegen: `pnpm --filter @workspace/api-spec run codegen`
