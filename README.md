# OddJobs v3

Hyperlocal job marketplace for Iligan City, launching at MSU-IIT.

**CONNECT. WORK. EARN.**

This checkout is the shared-backend rebuild of OddJobs. The legacy
`localStorage` app remains in the workspace `oddjobs/` checkout; v3 uses
Supabase Auth, Postgres, Realtime, and Storage.

Phase status, scope, and the remaining launch checklist live in
`docs/oddjobs-webapp-revamp-plan.md`. Product truth lives in `PRODUCT.md`.

---

## What is implemented

- Public landing page and `/discover`
- `/jobs` search, category/barangay filters, sorting, save, apply
- `/jobs/[id]` detail, apply flow, JobPosting structured data
- `/post` job posting with validated server actions
- Email/password auth, demo quick-start accounts, profile editing
- Public profiles at `/u/[handle]`
- 1:1 messages with Supabase Realtime
- Agreements: accept application, submit work, approve, dispute
- Two-way reviews with rating aggregation
- Profile tabs for reviews, jobs, and agreements
- Verification requests with private document upload
- Reports for jobs and profiles
- `/admin` moderation dashboard: verification, dispute, report, and audit
  queues; role-guarded for `is_admin`
- Installable PWA: manifest, service worker, offline fallback

Payments and escrow are **simulated only**. OddJobs does not hold or move
money. Verification is an admin-reviewed demo workflow, not an integration
with university or government records.

---

## Stack

- Next.js 16 App Router, React 19, TypeScript strict, Tailwind 3.4
- Supabase Auth, Postgres, Row Level Security, Realtime, Storage
- Zod validation for server actions
- `cheerio` + `robots-parser` for the existing crawler API

---

## Setup

```bash
npm ci
cp .env.example .env.local
# fill in the Supabase URL, publishable key, service role key,
# database password, and demo password
```

Migrations are applied from `supabase/migrations/`:

```bash
supabase link --project-ref <project-ref>
supabase db push --remote --password "$SUPABASE_DB_PASSWORD"
```

Seed the deterministic demo data:

```bash
npm run seed
```

Run the app:

```bash
npm run dev
```

Production build:

```bash
npm run build
npm run start
```

---

## Verification

```bash
npx tsc --noEmit
npm run lint
npm run build
npm run rls:test
npm run flow:test
npm run e2e
```

`rls:test`, `flow:test`, and `e2e` require a seeded project plus
`SUPABASE_SERVICE_ROLE_KEY`. `rls:test` checks the deny paths for every table
and RPC, including the admin queue and audit log.

`e2e` runs Playwright against `http://localhost:3000`. It reuses a running dev
server or starts `dev:webpack`. The marketplace test creates a uniquely named
job, applies, accepts it, then deletes the job and its conversation. Artifacts
land in gitignored `test-results/` and `playwright-report/`.

The required gates before a release are `tsc`, `lint`, `build`, `rls:test`,
`flow:test`, and `e2e`.

---

## Routes

| Route | Purpose |
|---|---|
| `/` | Public landing page |
| `/discover` | Signed-in discovery feed |
| `/jobs` | Search and filters |
| `/jobs/[id]` | Job detail, apply, save, report |
| `/post` | Create a job |
| `/messages` | Conversation list |
| `/messages/[id]` | Realtime thread |
| `/agreements/[id]` | Terms, work submission, approval, dispute, review |
| `/profile` | Overview, edit, verification, reviews, jobs, agreements |
| `/u/[handle]` | Public profile |
| `/admin` | Admin-only moderation dashboard |
| `/auth/sign-in`, `/auth/sign-up` | Auth |
| `/dev/design`, `/dev/health`, `/dev/data` | Development only; 404 in production |

---

## Data and security

- RLS is enabled on every public table. Access checks use
  `private.is_admin()` and `private.is_conversation_participant()`.
- Public RPCs are `security definer`, but each checks `auth.uid()`,
  ownership, or admin role before mutating.
- Admin decisions are written to `public.admin_audit_log` by database
  triggers, so the record cannot be skipped by calling the RPC directly.
- `verification-docs` is private. Owners and admins can read; the admin page
  creates one-hour signed URLs.
- `SUPABASE_SERVICE_ROLE_KEY` is server-only. Never expose it with
  `NEXT_PUBLIC_` or commit it.
- Generated types live in `src/types/database.ts`. Regenerate them after every
  schema change.

---

## Deployment

The v3 app uses a separate DNS record from the legacy app:
`v3.oddjobs.joalvergs.tech`.

Current Supabase project: `dklbuqffakojpsnldjhs` in `ap-southeast-2` (Sydney).
All migrations are applied and the demo seed is loaded.

The app is live at `https://v3.oddjobs.joalvergs.tech`. The Vercel project
also has the protected `https://oddjobs-v3.vercel.app` URL.

For a fresh environment:

1. Set `NEXT_PUBLIC_SUPABASE_URL` and
   `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in the Vercel project. The service
   role key stays local; the app does not use it at runtime.
2. Set the Supabase Auth site URL to
   `https://v3.oddjobs.joalvergs.tech` and add the localhost/preview redirects.
3. Attach `v3.oddjobs.joalvergs.tech` to the Vercel project.
4. At Name.com, add a CNAME for host `v3.oddjobs` pointing to
   `96d8dd5b762ddd5f.vercel-dns-017.com` (fallback:
   `cname.vercel-dns.com`).
5. Keep email confirmation disabled for the demo, or document the change.
6. Deploy the schema before the app; keep the previous deployment as rollback.

The Vercel project is connected to `oddjobs-org/oddjobs-v3`; pushes to `main`
deploy production automatically. The first deployment was uploaded with
`vercel --prod`, and subsequent pushes use the Git integration.

The Supabase free tier can pause after inactivity. Wake the project before a
demo.

---

## Design

The v3 interface uses the brochure identity: navy `#071B33`, orange `#FF8A1E`,
white, flat cards, and orange icon tiles. It does not use the legacy
zinc/amber glass system. See `DESIGN.md` for tokens, components, states, and
motion.

---

## Known cleanup

The legacy component island (`src/components/MainApp.tsx`, `AppContext.tsx`,
`mockData.ts`, and the components they import) is unreachable from v3 routes.
It should be removed before launch; it is intentionally left in place until
the removal is approved.
