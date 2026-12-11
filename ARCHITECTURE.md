# Architecture Note: Feature-Driven Architecture (FDA)

## Overview

Ajaia Docs is structured as an npm workspaces monorepo (`frontend/` and `backend/`) organized around **Feature-Driven Architecture (FDA)**. Rather than grouping files purely by technical layer across the whole app, domain capabilities are isolated into self-contained vertical slices.

### Frontend (`frontend/src/`)
- **`app/`**: Thin Next.js App Router pages (`page.tsx`, `docs/[id]/page.tsx`) that compose feature components without embedding business logic.
- **`features/`**: Self-contained vertical slices (`auth`, `documents`, `editor`, `file-import`, `sharing`), each owning its components, hooks, API client functions, and types.
- **`components/`**: Shared UI primitives (`ui/`), layout shells (`layout/`), and generic feedback dialogs (`feedback/`).

### Backend (`backend/src/`)
- **`features/`**: Domain slices (`auth`, `documents`, `file-import`, `sharing`) following a **Controller → Service → Repository** pattern.
  - Controllers handle HTTP request/response mapping.
  - Services enforce business & authorization rules (owner-only rename/share/delete vs. shared read/edit).
  - Repositories encapsulate Prisma queries against Neon Postgres.
- **`shared/`**: Cross-cutting middleware (`mock-auth.middleware.ts`, `validate.middleware.ts`, `error-handler.ts`) and structured `AppError` (`400`, `403`, `404`).
- **`config/`**: Zod-validated environment (`env.ts`), Prisma singleton (`db.ts`), and path-style Neon S3 client (`storage.ts`).

## Priorities & Tradeoffs

1. **Zero-Friction Mock Auth (`x-user-id`)**: Chosen over full OAuth/session cookies for the MVP so reviewers can switch between Alice, Bob, and Sara in one click while still enforcing real backend authorization on every endpoint.
2. **Last-Write-Wins Auto-Save (1s Debounce)**: Prioritized a clean, reliable TipTap editing loop with explicit Save + debounced auto-save over CRDT/WebSocket conflict resolution, keeping the MVP simple and deterministic.
3. **Private Object Storage + Presigned URLs**: Original `.txt` and `.md` files are stored in Neon Object Storage's private `uploads` bucket; Postgres stores only the object key, and authorized users receive short-lived presigned GET URLs on demand.
