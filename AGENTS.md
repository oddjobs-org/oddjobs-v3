# AGENTS.md

Guidance for AI agents and humans working in the v3 repository.

**Read this before changing anything.** The v3 app is a Supabase-backed rewrite,
not the legacy `localStorage` app.

---

## 1. What this is

OddJobs is a hyperlocal job marketplace for Iligan City, launching at MSU-IIT,
built as the BCA172 Technopreneurship MVP.

- **Repo:** https://github.com/oddjobs-org/oddjobs-v3 (branch `main`)
- **Stack:** Next.js 16 App Router · React 19 · TypeScript strict · Tailwind 3.4
- **Backend:** Supabase Auth, Postgres, RLS, Realtime, Storage
- **Product truth:** `PRODUCT.md`
- **Phase plan:** `docs/oddjobs-webapp-revamp-plan.md`
- **Design system:** `DESIGN.md`

There is no separate API server. Reads happen in server components; mutations
happen in server actions or security-definer RPCs.

Payments and escrow are simulated only. Never describe them as real money
movement, custody, or protection.

---

## 2. Commands

```bash
npm ci
npm run dev          # next dev --turbopack
npm run dev:webpack  # fallback when Turbopack font resolution fails
npm run build        # next build
npm run start        # next start
npm run lint         # eslint src public/sw.js
npm run seed         # demo users + synthetic marketplace data
npm run rls:test     # deny-path checks against the seeded project
npm run flow:test    # agreement flow checks against the seeded project
npm run e2e          # Playwright smoke + marketplace flow
npx tsc --noEmit     # strict type check
```

`npm run lint` is scoped on purpose. Do **not** change it to `eslint .`
(which sweeps `.next/`, vendored CLI files, and generated output) or
`next lint` (removed in Next 16).

Required release gates:

```bash
npx tsc --noEmit && npm run lint && npm run build
```

Run `rls:test`, `flow:test`, and `e2e` after any schema, policy, RPC, seed, or
core-flow change. They require `.env.local` with the service role key. Playwright
reuses a running `localhost:3000` or starts `dev:webpack`; the marketplace test
creates and deletes its own job.

---

## 3. Architecture map

```text
src/
  app/
    (app)/
      admin/page.tsx          admin-only moderation dashboard
      discover/page.tsx       signed-in discovery
      jobs/                   list, detail, apply, save, report
      post/                   create job
      messages/               list + realtime thread
      agreements/[id]/        terms, work, approve, dispute, review
      profile/                overview, edit, verification, tabs
      u/[handle]/             public profile
    auth/                     sign in / sign up
    dev/                      design, health, data; 404 in production
    api/crawl/route.ts        existing crawler API
    layout.tsx                metadata, fonts, PWA registration
    manifest.ts               web app manifest
  components/
    admin/                    (add admin-only presentational components here)
    app/                      header + bottom navigation
    auth/                     auth forms
    brand/                    logo + mark
    jobs/                     job cards, apply, post, save
    marketing/                landing preview
    messages/                 realtime thread
    moderation/               report form
    profile/                  avatar, edit, verification
    ui/                       Button, Card, Badge, Input, Select, Textarea
  lib/
    actions/                  server actions (admin, agreements, auth, jobs,
                              messages, profile, reports)
    crawl/                    crawler library; safety invariants below
    supabase/                 browser/server/proxy clients
    constants.ts              closed unions + labels
    format.ts                 display helpers
    queries.ts                shared server reads
    validation.ts             Zod schemas
  types/
    database.ts               generated Supabase types
    index.ts                  legacy-only types; remove with legacy island
supabase/
  migrations/                 schema, RLS, RPCs, storage, audit
scripts/
  seed-demo.mjs               idempotent demo seed
  rls-test.mjs                deny-path suite
  agreement-flow-test.mjs     agreement RPC flow
```

### Navigation

The app uses real App Router routes. The bottom navigation has five entries:
Discover, Jobs, Post, Messages, Profile. Admin is reached from the header or
profile card and is role-gated. Do not add a sixth bottom tab.

### Data access

- Server components use `createClient()` from `src/lib/supabase/server.ts`
  through `getCurrentProfile()` or directly.
- Client components never hold the service role key.
- Mutations use server actions with Zod validation.
- Multi-row mutations use Postgres RPCs so ownership checks and state
  transitions stay atomic.
- All ids are UUIDs.

---

## 4. Supabase rules

### Migrations

- Migrations live in `supabase/migrations/` and are applied with
  `supabase db push --remote --password "$SUPABASE_DB_PASSWORD"`.
- Never edit an applied migration. Add a new timestamped file.
- Regenerate `src/types/database.ts` after every schema change.
- Deploy schema before app code that depends on it.

### RLS

- RLS is enabled on every public table.
- Public read is limited to marketplace data (profiles, jobs, reviews).
- Private rows are owner-, participant-, or admin-scoped.
- `private.is_admin()` and `private.is_conversation_participant()` are the
  only role helpers. Do not bypass RLS with a service-role client in app code.
- Public RPCs are `security definer`; each must check `auth.uid()`, ownership,
  or admin role before mutating.
- Do not add a bare `security definer` function.
- Admin message reads are allowed for moderation. Do not expose that policy to
  non-admin roles.

### Audit log

`public.admin_audit_log` records every verification, dispute, and report
decision. Rows are written by triggers on the moderation tables, not by the
client. Admins can read the log; nobody can insert or update it through the
API. Keep it that way.

### Storage

- `avatars` and `job-images` are public.
- `verification-docs` is private. Paths are `userId/uuid.ext`; owners and
  admins can read. The admin page creates one-hour signed URLs.
- Verification uploads are limited to PNG, JPEG, WebP, or PDF, max 10 MB.
- The server action body limit is 12 MB in `next.config.ts`; do not raise it
  without a matching bucket limit and validation.

---

## 5. Admin moderation

- `/admin` is role-gated in the page: signed-out users go to sign-in;
  non-admins get `notFound()`.
- Admin actions also re-check the role server-side through `requireAdmin()`.
- Queues: pending verifications, open disputes, open reports.
- The audit tab reads `admin_audit_log` newest first.
- Reports can target jobs, profiles, or messages. The admin page resolves the
  target and shows a link or the reported message body.
- Verification document links must be signed URLs, not public bucket URLs.
- Do not move admin authorization into client-side conditionals.

---

## 6. Report and verification flows

### Verification

1. Member submits kind, ID/permit number, and either a file or a URL.
2. The action rejects duplicate pending requests.
3. The file is uploaded to `verification-docs`; the row stores the storage
   path (or the external URL).
4. Admin approves or rejects with notes.
5. Approval updates `profiles.verification_status` and
   `profiles.verification_kind`.
6. The trigger writes an audit row.

### Reports

1. A signed-in member reports a job or profile from the detail page.
2. The action validates the target exists and is readable by the reporter.
3. The report row is inserted as the reporter.
4. Admin resolves it as `reviewed`, `dismissed`, or `actioned`.
5. The trigger writes an audit row.

Never add a report surface that silently posts to a different target type.

---

## 7. Crawler safety invariants

`POST /api/crawl` is the only API route. Treat these as product requirements:

1. **robots.txt:** `2xx` parse; `404`/missing → allow-all; any `4xx` except
   `429` → allow-all; `429` → refuse; `5xx`/DNS failure → halt the origin.
2. **Pacing:** one request at a time per origin, at least 1500 ms with ±25%
   jitter, `Crawl-delay` honored (refuse >30 s), 15 s per attempt.
3. **Retries:** `5xx`/network `2s/4s/8s`, max 3; `429` honors `Retry-After`
   capped at 60 s, max 2.
4. **Hard bans halt the origin:** `401`/`403`/`999`/`451`, Cloudflare
   challenge/server signals, challenge-page markers, or a non-HTML `200`.
5. **Honest User-Agent** from `config.ts`; never impersonate another brand.
6. **SSRF guard:** reject non-HTTP(S), credentialed URLs, local/internal
   suffixes, and DNS-resolved private/loopback/link-local/reserved addresses.
   Re-validate every redirect.
7. **Scope:** public, organization-owned career pages only. Never crawl
   Facebook, Instagram, or LinkedIn feeds.
8. **Errors:** typed `CrawlFailureReason` plus human notes; never leak stack
   traces.

There is no user-facing crawler UI in v3. Do not claim there is one.

---

## 8. PWA

- `src/app/manifest.ts` serves `/manifest.webmanifest`.
- Icons must match real file dimensions: `icon-192.png`, `icon-512.png`, and
  maskable variants.
- `public/sw.js` is hand-written. Cache-first for immutable `/_next/static`;
  stale-while-revalidate for navigations; bounded 60-entry runtime cache;
  offline fallback.
- Never cache `/api/*`, non-GET requests, or cross-origin responses.
- Bump `CACHE_VERSION` when cached assets change.
- `src/components/RegisterSW.tsx` unregisters stray workers before registering
  `/sw.js`.

---

## 9. Design system

The brochure identity is the source of truth: navy `#071B33`, orange `#FF8A1E`,
white, flat cards, orange icon tiles, no glass/glow.

- Page shell: navy background, white body text, `font-body`.
- Cards: `rounded-2xl border border-brand-line bg-white p-5 text-brand-navy
  shadow-card`.
- Primary action: orange background with navy text.
- Secondary action: white or bordered navy text.
- Body copy: `text-brand-muted` on white; `text-white/60` on navy.
- Buttons and links need visible keyboard focus.
- Do not reintroduce `.glass-*` or amber legacy helpers in new components.
- Use `Card`, `Button`, `Badge`, `Input`, `Select`, `Textarea`, and
  `SubmitButton` before adding new primitives.
- Empty, loading, and error states are required on every new route.

See `DESIGN.md` for tokens and component states.

---

## 10. Deployment

- The v3 app is deployed separately from the legacy app at
  `v3.oddjobs.joalvergs.tech`.
- Current Supabase project: `dklbuqffakojpsnldjhs` (`ap-southeast-2`).
- Vercel env: `NEXT_PUBLIC_SUPABASE_URL` and
  `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Keep the service role key local; the
  app does not use it at runtime.
- Supabase Auth: set the site URL and redirect URLs to the v3 domain.
- Apply migrations before deploying dependent app code.
- Keep the previous Vercel deployment as rollback.
- Do not push, apply a production migration, or deploy without explicit
  approval in that turn.

---

## 11. Known cleanup

The legacy component island is unreachable from v3 routes:

- `src/components/MainApp.tsx`
- `src/components/AppContext` consumers (`LandingPage`, `SwipeHome`,
  `JobListings`, `RandomConnect`, `PostJob`, `AgreementView`, `ProfileView`,
  `AdminDashboard`, `BottomDock`, `AuthModal`, `Toast`, `ReviewModal`,
  `QuickPersonaSwitcher`)
- `src/context/AppContext.tsx`
- `src/data/mockData.ts`
- `src/types/index.ts`

Do not build on these files. Remove them only with explicit approval; the
crawler library and `public/oddjobs-cli.js` are separate.

---

## 12. Checklist for agents

1. Read `PRODUCT.md`, this file, and the files you will touch.
2. Keep write scopes narrow.
3. Add Zod validation for every new form or action.
4. Add RLS for every new table; add deny-path tests.
5. Regenerate database types after a schema change.
6. Verify with `npx tsc --noEmit`, `npm run lint`, and `npm run build`.
7. For schema/RPC changes, also run `npm run rls:test` and `npm run flow:test`.
8. Never commit `.env.local`, service keys, or generated `.next/` output.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
