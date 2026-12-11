# AI-Native Workflow Note

## 1. AI Tools Used
- **Antigravity AI Coding Assistant** (agentic planning, codebase refactoring, Prisma/Express/Next.js implementation, and Vitest test authoring)
- **Neon CLI & Neon Skill Documentation** (for Lakebase Postgres and S3-compatible Neon Object Storage provisioning and configuration)
- **SuperDoc v2 Documentation** (for `@superdoc-dev/react` integration, `.docx` streaming/export, and `editing` / `suggesting` / `viewing` modes)

---

## 2. Where AI Materially Sped Up Work
- **Infrastructure & Cloud Service Wiring**: Generated and verified the Neon Postgres Prisma schema (`User`, `Document`, `DocumentShare`, `DocumentComment`, `DocumentVersion`), database seed script, and S3-compatible Neon Object Storage client (`PutObjectCommand`, `GetObjectCommand`, presigned URLs, and binary streaming).
- **Feature-Driven Architecture (FDA) Refactoring**: Quickly reorganized the application into clean, self-contained vertical slices across independent `frontend/` (8 feature modules) and `backend/` (7 feature modules) packages following `Controller -> Service -> Repository`.
- **Collaborative Stretch Features & Automated Tests**: Accelerated implementation of role-based sharing (`OWNER`, `EDITOR`, `COMMENTER`, `VIEWER`), active presence polling, comments drawer + Suggesting mode, version history snapshots with one-click restore, `.docx`/`.md`/`.pdf` export, and 5 Vitest test suites (6 integration tests).

---

## 3. What AI-Generated Output Was Changed or Rejected
Several initial AI assumptions and outputs required deliberate engineering correction or rejection:

1. **Replaced TipTap with SuperDoc v2 (and Fixed v2 API Missteps)**:
   - *Initial output:* The first iteration scaffolded TipTap with HTML conversion for imported files.
   - *Decision:* Replaced TipTap completely with **SuperDoc** (`@superdoc-dev/react` + `superdoc`) so `.docx` files render, edit, and round-trip save natively.
   - *Corrections made:* Rejected deprecated `getHTML()` calls and invalid `doc.replace({ target: { kind: "story" } })` TypeScript overloads; switched to `doc.getHtml({})`, `doc.getMarkdown({})`, and `doc.clearContent({})` + `doc.insert({ type: "html", value })` under `next/dynamic(..., { ssr: false })`.
2. **Enforced Strict File Upload Scope (`.docx`, `.txt`, `.md` Only)**:
   - *Initial output:* Included legacy `.doc` parsing via `word-extractor`.
   - *Decision:* Removed `.doc` and `word-extractor` completely to keep validation deterministic and match the `.docx`, `.txt`, and `.md` (<= 2MB) product boundary.
3. **Rejected npm Workspaces in Favor of Independent Packages**:
   - *Initial output:* Used root npm `"workspaces"` linking `@ajaia/frontend` and `@ajaia/backend`.
   - *Decision:* Removed `"workspaces"` after encountering Windows symlink `EPERM` errors and deployment coupling; split dependencies into standalone `frontend/package.json` and `backend/package.json` with root `--prefix` scripts so Vercel and Railway deploy cleanly and independently.
4. **Upgraded Auth Flow from Mock-Only to Login/Sign Up + Switcher**:
   - *Initial output:* Landed directly on the document dashboard with only a mock dropdown.
   - *Decision:* Designed `/` as a split-screen Login & Sign Up page backed by salted `scryptSync` + `timingSafeEqual` password verification, while retaining the one-click **Active User Switcher** inside `/dashboard` and `/docs/[id]` for fast reviewer testing.
5. **Runtime & Build Hardening**:
   - Fixed Express CORS middleware to dynamically reflect the caller origin when `CORS_ORIGIN` includes `*` (avoiding invalid `origin: "*"` + `credentials: true` browser rejections across `localhost` and Vercel).
   - Switched Next.js 16 production builds on Windows to `next build --webpack` and replaced `next/font/google` with system `font-sans` to eliminate offline build/NTFS junction failures.
   - Configured Vitest with `fileParallelism: false` and 60s timeouts so Neon Postgres integration suites run reliably without connection/fork contention.

---

## 4. How Correctness, UX Quality, and Reliability Were Verified
- **Automated Integration & Unit Tests (`npm test`)**: Executed all 5 Vitest suites (6 tests) against live **Neon Postgres** and **Neon Object Storage**:
  - `auth.test.ts`: Registration, duplicate email rejection, and password login verification.
  - `documents.test.ts`: Document creation, inline renaming, and rich-text persistence.
  - `file-import.test.ts`: Accepts `.docx`, `.txt`, `.md` uploads to Neon Object Storage and rejects `.doc`, `.pdf`, and `.exe` with `400`.
  - `sharing.test.ts`: Enforces `403 Forbidden` for unshared users and verifies `VIEWER`, `COMMENTER`, `EDITOR`, and owner-only permissions.
  - `collaboration.test.ts`: Verifies comments/resolve permissions, version history snapshot & restore (`VIEWER` blocked with `403`), and presence heartbeat/leave.
- **Clean TypeScript & Production Builds (`npm run build`)**: Verified zero compilation or bundling errors across both `backend/` (`tsc`) and `frontend/` (`next build --webpack` generating `/`, `/dashboard`, `/docs/[id]`).
- **End-to-End UX & Security Checks**: Tested multi-user role transitions (`Alice` / `Bob` / `Sara`), `.docx` round-trip reload fidelity, presigned `"Original File ↗"` downloads, and UI/API parity for permission errors and toast feedback.
