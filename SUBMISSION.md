# Submission Overview — Ajaia Docs

## 1. What Is Included in This Submission

| Item                       | Location / Filename                                | Description                                                                                     |
| -------------------------- | -------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| **Source Code**            | `frontend/`, `backend/`, `package.json`, `neon.ts` | Full-stack FDA monorepo (excludes `node_modules/`, `.next/`, `dist/`, `.env*`, `.neon`)         |
| **Setup & Run Guide**      | [README.md](./README.md)                           | Monorepo layout, local setup steps, env var names, seeded accounts, and supported file formats  |
| **Architecture Note**      | [ARCHITECTURE.md](./ARCHITECTURE.md)               | Feature-Driven Architecture (FDA) breakdown, data models, priorities, and engineering tradeoffs |
| **AI Workflow Note**       | [AI_WORKFLOW.md](./AI_WORKFLOW.md)                 | AI tools used, speedups, AI outputs rejected/corrected, and verification methodology            |
| **Submission Manifest**    | [SUBMISSION.md](./SUBMISSION.md)                   | This file: inventory, live links, test credentials, and scope transparency                      |
| **Walkthrough Video Link** | `WALKTHROUGH_VIDEO.txt`                            | Text file containing the 3–5 minute Loom/YouTube walkthrough URL                                |

---

## 2. Live Deployment & Walkthrough Links

- **Live Backend API (Railway):** https://ai-native-production-59dfda85.up.railway.app/ (Health check: `GET /api/health`)
- **Live Frontend App (Vercel):** `https://ai-native-c1pa-kxb51vekm-daniyalafzalwork-gmailcoms-projects.vercel.app`
- **Walkthrough Video (3–5 min):**
  `https://www.loom.com/share/439b9b9ea20b4ecf91356a0e849b3d82`
  `https://www.loom.com/share/fca35e1a3e9f4e84816a423a5b53236a`

---

## 3. Test Credentials & Seeded Users

Reviewers can sign in on the main **Login / Sign Up** page (`/`), register a new account, or use the **Quick Demo Access** buttons and navbar **Active User Switcher** inside `/dashboard` and `/docs/[id]`:

| User           | Email              | Password      | Seeded Data / Suggested Test Flow                                                                   |
| -------------- | ------------------ | ------------- | --------------------------------------------------------------------------------------------------- |
| **Alice Chen** | `alice@ajaia.test` | `password123` | Owns _Q4 Product Roadmap & Launch Plan_ (shared with Bob)                                           |
| **Bob Miller** | `bob@ajaia.test`   | `password123` | Owns _Engineering Architecture Notes_; sees Alice's doc under **Shared with Me**                    |
| **Sara Khan**  | `sara@ajaia.test`  | `password123` | Unshared by default (`403` before sharing); test granting `Viewer`, `Commenter`, and `Editor` roles |

---

## 4. Local Setup & Verification Commands

```bash
# 1. Install dependencies for root, backend, and frontend
npm run install:all

# 2. Configure environment variables (see README.md for required variable names)
#    - backend/.env (DATABASE_URL, DATABASE_URL_UNPOOLED, AWS_* S3 vars)
#    - frontend/.env.local (NEXT_PUBLIC_API_URL=http://localhost:4000/api)

# 3. Sync Neon Postgres schema & seed sample users/documents
npm run db:push
npm run db:seed

# 4. Run frontend (http://localhost:3000) & backend (http://localhost:4000/api)
npm run dev

# 5. Run automated Vitest suites (5 files, 6 tests) & production builds
npm test
npm run build
```

**Supported File Formats for Import:** `.docx`, `.txt`, `.md` (max **2MB**), persisted in **Neon Object Storage**.

---

## 5. Scope Transparency: Working vs. Next Priorities

### What Is Working End-to-End

- **Core Document Lifecycle:** Create, inline rename, edit, explicit save, reload persistence, and delete (owner-only).
- **SuperDoc Rich-Text & `.docx` Editing:** Bold, italic, underline, headings, lists, and native `.docx` formatting/export.
- **Neon Object Storage File Import:** `.docx`, `.txt`, and `.md` (<= 2MB) uploads to private S3 bucket `uploads`, binary proxy streaming into SuperDoc, versioned `.docx` saving, and presigned `"Original File ↗"` downloads (`400` validation errors on unsupported types).
- **Sharing & RBAC:** **My Documents** vs. **Shared with Me** separation with **Owner**, **Editor**, **Commenter**, and **Viewer** permissions enforced on every backend route.
- **Collaborative & Productivity Enhancements:** Active presence bar (5s heartbeat), comments drawer + Suggesting mode, automatic version snapshots with preview & one-click restore, and export to `.docx`, `.md`, and `.pdf`.
- **Quality & Tests:** Zod validation, structured JSON errors (`400`/`401`/`403`/`404`), clean builds (`npm run build`), and 5 passing Vitest integration/unit test files (`npm test`).

### Intentionally Scoped Out (MVP Tradeoffs)

- **Real-Time CRDT / WebSocket Sync:** Chosen explicit Save + versioned snapshots + 5s presence polling over Yjs/WebSockets so persistence remains deterministic within the timebox.
- **Production Auth Tokens / OAuth:** Implemented password registration/login (`scryptSync`) paired with an `x-user-id` Active User Switcher for zero-friction multi-user evaluation instead of full JWT/HTTP-only cookie sessions or OAuth.
- **Distributed Presence Store:** Active viewer presence is held in-memory on the backend (single-instance MVP) rather than Redis.

### What I Would Build Next (With Another 2–4 Hours)

1. **HTTP-Only JWT / Session Cookies:** Issue signed session cookies on login/signup and remove header-based user switching in production builds.
2. **True Real-Time Co-Editing:** Wire SuperDoc collaboration (`Yjs` + WebSockets) backed by Redis for live cursor/text sync and multi-instance presence.
3. **Inline Text-Anchored Comments:** Attach comment threads directly to selected text ranges inside SuperDoc rather than document-level threads.
4. **E2E Browser Tests & CI:** Add Playwright tests covering Login -> Import `.docx` -> Share -> Restore Version and run `npm test` + `npm run build` automatically in GitHub Actions.
