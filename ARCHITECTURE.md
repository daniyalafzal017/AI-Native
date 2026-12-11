# Architecture Note: Feature-Driven Architecture (FDA)

## Overview

Ajaia Docs is structured as an independent-packages monorepo (`frontend/` and `backend/`) organized around **Feature-Driven Architecture (FDA)**. Rather than grouping code solely by technical layer across the entire application, domain capabilities are isolated into self-contained vertical slices, and each app maintains its own `package.json` and `node_modules/` (orchestrated from the root via `npm --prefix` scripts) so they can be built and deployed independently (e.g., Vercel for `frontend/`, Railway for `backend/`).

### Frontend (`frontend/src/`)
- **`app/`**: Thin Next.js App Router pages that compose feature modules without embedding business logic:
  - `/` (`page.tsx`): Attractive split-screen Login & Sign Up entry page (`AuthPageView`) with Quick Demo Access buttons.
  - `/dashboard` (`dashboard/page.tsx`): Owned (`My Documents`) vs. Shared (`Shared with Me`) document dashboard.
  - `/docs/[id]` (`docs/[id]/page.tsx`): Collaborative document editor workspace.
- **`features/`**: Self-contained vertical slices (`auth`, `comments`, `documents`, `editor`, `file-import`, `presence`, `sharing`, `versions`), each owning its components, hooks, API functions, utilities, and types.
- **`components/`**: Shared UI primitives (`ui/`), layout shells (`layout/`), and reusable feedback dialogs (`feedback/`).

### Backend (`backend/src/`)
- **`features/`**: Seven domain slices (`auth`, `documents`, `file-import`, `sharing`, `comments`, `versions`, `presence`) following a clean **Controller -> Service -> Repository** (or in-memory service for presence) layering:
  - **Controllers** parse validated HTTP inputs and format JSON/stream responses.
  - **Services** enforce business logic and role-based access control (`OWNER`, `EDITOR`, `COMMENTER`, `VIEWER`).
  - **Repositories / Prisma** persist state in Neon Postgres across five models: `User`, `Document`, `DocumentShare` (`ShareRole`: `VIEWER | COMMENTER | EDITOR`), `DocumentComment`, and `DocumentVersion`.
- **`shared/`**: Cross-cutting middleware (`mock-auth.middleware.ts`, `validate.middleware.ts`, `error-handler.ts`), `async-handler.ts`, `password.util.ts` (`scryptSync` + `timingSafeEqual`), and structured `AppError` (`400`, `401`, `403`, `404`).
- **`config/`**: Zod-validated environment (`env.ts`), Prisma singleton (`db.ts`), and path-style Neon S3 Object Storage client (`storage.ts` wired to the private `uploads` bucket).

## Priorities & Tradeoffs

1. **Independent `frontend/` & `backend/` Packages (No npm Workspaces)**: Each app installs and bundles its own dependencies independently. This enables zero-friction separate deployments (Vercel for Next.js, Railway for Express) and avoids Windows symlink `EPERM` issues when managing workspace links.
2. **Lightweight Password Auth + One-Click Switcher (`x-user-id`)**: Users can register and sign in via `/` using salted `scryptSync` password hashing, while reviewers can still switch between `alice@ajaia.test`, `bob@ajaia.test`, and `sara@ajaia.test` in one click via the navbar switcher. Every backend route enforces real role-based authorization (`OWNER`, `EDITOR`, `COMMENTER`, `VIEWER`) rather than trusting client-side UI hides.
3. **SuperDoc v2 Editor + Explicit Save & Versioned Snapshots**: Loaded client-side via `next/dynamic(..., { ssr: false })`, SuperDoc provides native `.docx` fidelity, rich-text formatting, and built-in `editing`, `suggesting`, and `viewing` modes gated by user role. We prioritized deterministic explicit Save + automatic `DocumentVersion` snapshots (with preview and one-click restore) over full CRDT/WebSocket conflict resolution within the MVP scope.
4. **Private Neon Object Storage with CORS-Safe Proxy & Immutable `.docx` Keys**: Uploaded `.docx`, `.txt`, and `.md` files (<= 2MB) are stored in Neon Object Storage's private `uploads` bucket. Authorized viewers receive either short-lived presigned GET URLs (`GET /api/documents/:id/source-file`) for `"Original File ↗"` downloads or a CORS-safe backend binary stream (`GET /api/documents/:id/source-file/content`) for SuperDoc hydration. Saving edited `.docx` documents (`PUT /api/documents/:id/docx`) writes to a new timestamped S3 key so historical `DocumentVersion` records preserve exact binary pointers for faithful restores.
5. **In-Memory Presence Polling**: Active collaborator indicators use a lightweight 5-second heartbeat (`POST /api/documents/:id/presence`) with a 20-second TTL and `pagehide` leave cleanup. Storing ephemeral presence in memory avoids unnecessary Postgres write amplification; moving to Redis/WebSockets is the straightforward next step for multi-instance horizontal scaling.
