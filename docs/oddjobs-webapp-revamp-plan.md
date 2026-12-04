# OddJobs Web App Revamp Plan

**Project:** oddjobs.joalvergs.tech · BCA172 Technopreneurship
**Status:** Phases 0–4 implemented in `oddjobs-v3`; Phase 5 code, docs, and manual smoke checks complete. The new Supabase project is migrated and seeded, `rls:test` plus `flow:test` pass, and the app is deployed to Vercel. Only the `v3.oddjobs.joalvergs.tech` DNS record remains.
**Repo:** https://github.com/oddjobs-org/oddjobs-v3
**Product truth:** `PRODUCT.md`
**Visual reference:** `docs/brochure/oddjobs-brochure-mock-outside.png`, `docs/brochure/oddjobs-brochure-mock-inside.png`

---

## 1. Decision summary

| Decision | Choice |
|---|---|
| Audience | Hyperlocal Iligan marketplace; MSU-IIT is the launch community. Students, freelancers, local businesses, and households can post and work. |
| Backend | Supabase Auth, Postgres, Realtime, and Storage. Shared accounts and data replace localStorage. |
| Navigation | Five tabs: Discover, Jobs, Post, Messages, Profile. Agreements and Admin live inside Profile/activity, role-gated. |
| Visual identity | Brochure-led: navy `#071B33`, orange `#FF8A1E`, white, flat cards, orange icon tiles, no glass/glow. |
| Payments | Simulated only. No gateway, no escrow, no money movement. Every payment surface says so. |
| Swipe deck | Removed as a separate tab. Replaced by a Quick Apply action inside Jobs. |
| Crawler | Keep the existing API and safety invariants. Remove the landing-page marketing block; no user-facing importer in this revamp. |
| Hosting | New Vercel project `oddjobs-v3`; new Supabase project in `ap-southeast-2` (Sydney), free tier. |

---

## 2. Why revamp

The current app is a capable prototype, but it is three products at once: a campus-only gig board, a Tinder-style swipe deck, and an escrow marketplace. The brochure describes a different, clearer product: a hyperlocal job marketplace for everyone in the community.

### Current-state audit

| Area | Current state | Problem |
|---|---|---|
| Brand | Lowercase "oddJobs"; legacy `addJobs` logo; zinc/amber glass UI | Does not match the brochure's OddJobs wordmark or navy/orange/white identity |
| Audience | Copy says "exclusively for MSU-IIT"; seed jobs are campus orgs and faculty | Brochure includes job seekers, freelancers, local businesses, and households |
| Navigation | 8 bottom-dock tabs: Home, Find Gigs, Swipe, Post Gig, Collab, Agreements, Admin, Profile | Overloaded; no clear primary path; Admin appears for admins only, but the dock still shifts |
| Routing | `activeTab` state in `MainApp`; no URLs | No shareable job links, no back button, no deep links, no SEO |
| Claims | "Platform escrow", "100% guaranteed", "₱240K+ paid", "100% verified IDs", "0% escrow default" | Contradicts the brochure's prototype notice and the project's own accuracy rules |
| Backend | localStorage; auth is simulated; passwords never checked | Data does not persist across devices; admin and worker share one browser state |
| Seed data | 5 jobs, 7 categories, campus-only requesters | Too thin for a marketplace demo; categories do not match the brochure |
| Features | Swipe deck, random peer directory, chat, agreements, disputes, verification, BMC admin panel | Several features are not in the brochure; chat is disconnected from jobs |
| Technical | `postJob`/`addJobs` use captured `jobs` state; no tests; lint scoped; unused assets | Concurrent writes can overwrite; no regression safety; dead weight |
| Docs | `AGENTS.md` says "no backend"; README is stale | Will be false after Supabase |

### What the brochure actually promises

- **Audience:** students, job seekers, skilled individuals/freelancers, local businesses, households.
- **Flow:** Discover → Connect → Work → Earn.
- **Features:** location-based discovery, job posting and applications, skill-based profiles, peer connection and chat, digital agreement workspace, ratings and reviews.
- **Trust:** student verification, two-way ratings, digital agreements, admin review and moderation.
- **Honesty:** a prototype notice that labels simulated chat, verification, and payment steps, and calls real payments, escrow, production auth, and a shared backend future work.

The revamp keeps the brochure's product and flow, implements the shared backend/auth it called future work, and keeps payments/escrow honestly simulated.

---

## 3. Target product

### Positioning

**OddJobs — Work nearby. Hire locally.**
A hyperlocal job marketplace for Iligan, starting at MSU-IIT. Find nearby work, agree on the terms, and build a trusted local reputation.

### Core loop

```mermaid
flowchart LR
  A[Discover nearby jobs] --> B[Apply or message]
  B --> C[Agree on terms]
  C --> D[Do the work]
  D --> E[Approve and review]
  E --> A
  C --> F[Agreement record]
  F --> E
```

### Roles

| Role | Can post | Can work | Admin |
|---|---|---|---|
| Student | Yes | Yes | No |
| Job seeker | Yes | Yes | No |
| Freelancer | Yes | Yes | No |
| Local business | Yes | Yes | No |
| Household | Yes | Yes | No |
| Moderator | Yes | Yes | Yes |

Role is a profile identity, not a permission boundary. `is_admin` is a separate flag. Anyone can hire; anyone can offer work.

### Information architecture

| Route | Purpose | Access |
|---|---|---|
| `/` | Marketing landing: brochure story, audience, four steps, trust, prototype notice | Public |
| `/jobs` | Full job search, filters, category and barangay browsing | Public |
| `/jobs/[id]` | Job detail, requester, apply sheet, share | Public; apply requires auth |
| `/post` | Post a job | Auth |
| `/messages` | Conversation list | Auth |
| `/messages/[id]` | Thread with job context, realtime | Auth, participant only |
| `/profile` | Own profile, verification, reviews, activity, agreements, admin link | Auth |
| `/u/[handle]` | Public profile | Public |
| `/agreements/[id]` | Agreement workspace: terms, submission, approval, dispute | Auth, participant/admin |
| `/admin` | Verification queue, disputes, reports, metrics | Admin only |
| `/auth/sign-in`, `/auth/sign-up` | Auth | Public |
| `/auth/callback` | Supabase email/OAuth callback | Public |

### Five-tab navigation

| Tab | Route | Icon | Notes |
|---|---|---|---|
| Discover | `/` (app home after auth) or `/discover` | Compass/Search | Curated nearby jobs, categories, recommended |
| Jobs | `/jobs` | Briefcase | Full search and filters |
| Post | `/post` | Plus | Center action, visually emphasized |
| Messages | `/messages` | MessageCircle | Unread badge |
| Profile | `/profile` | User | Avatar when signed in |

Agreements are reached from a job, a profile activity tab, or a message. Admin is reached from Profile. No separate dock items.

**Landing vs app home:** `/` stays the public marketing page. Signed-in users land on `/discover` (or `/jobs` if we skip a separate discover route). Recommendation: build `/discover` as the signed-in home; keep `/` public. This avoids a marketing page inside the app shell.

---

## 4. Brand and design system

The mock brochure is the visual authority. This is a replacement visual world, not a reskin of the zinc/amber glass system.

### Tokens

| Token | Value | Use |
|---|---|---|
| `--navy` | `#071B33` | Page background, app shell, dark panels |
| `--navy-2` | `#0B2444` | Elevated dark surface, nav bar |
| `--orange` | `#FF8A1E` | Primary CTA, active states, icon tiles, highlights |
| `--orange-soft` | `#FFB25E` | Hover, soft fills, illustration accents |
| `--white` | `#FFFFFF` | Cards, text on navy |
| `--mist` | `#F2F6FA` | Page sections on light backgrounds |
| `--cream` | `#FFF7ED` | Warm callout panels |
| `--muted` | `#4C5D73` | Secondary text on white |
| `--line` | `rgba(7,27,51,.14)` | Borders on white |
| `--line-light` | `rgba(255,255,255,.18)` | Borders on navy |

**Contrast rule:** orange on navy is `7.34:1` and passes. White on orange is `2.36:1` and fails for normal text. Primary orange buttons use **navy text**, not white. This deliberately differs from the mock where white-on-orange appears; accessibility wins.

### Typography

- **Display:** a geometric bold sans that matches the mock's wordmark and uppercase headings. Recommend Poppins (600/700/800) or Montserrat (700/800); choose one after comparing the logo lockup. Load with `next/font`, subset Latin.
- **Body/UI:** Inter (400/500/600) for readable interface text. Do not use Inter as the display face.
- **Scale:** display 40/48/64, h1 32/40, h2 24/32, h3 18/24, body 14/16, small 12/16, micro 11/16.
- **Case:** display headings may be uppercase like the brochure. Body copy is sentence case. No exclamation marks in product UI; the brochure's "LET'S CONNECT!" is print voice, not app voice.

### Components

| Component | Spec |
|---|---|
| Button primary | Orange fill, navy text, 12px radius, 44px min height, subtle shadow, 150ms transition |
| Button secondary | White fill, navy text, 1px `--line`, same height |
| Button ghost | Transparent, navy or white text, orange hover |
| Card | White, 20–24px radius, 1px `--line`, no glass, no glow; dark variant `--navy-2` |
| Icon tile | 48px orange-soft circle or rounded square, orange/dark icon |
| Chip | Mist fill, navy text, 999px radius; selected = orange fill, navy text |
| Input | White or mist fill, 1px `--line`, 12px radius, orange focus ring |
| Badge | Verified = navy fill/white text or orange; status colors use accessible pairs |
| Bottom nav | Navy bar, white icons, orange active, safe-area padding |
| Sheet/modal | White or navy-2, 24px top radius, focus trap, Escape to close |
| Empty state | Icon tile, one sentence, one action |

### Layout

- Navy page field; white content cards; orange as the action color.
- 8px spacing rhythm; section padding 48–80px desktop, 24–32px mobile.
- Max content width 1120–1200px; app content 720–960px.
- Radii: 12px controls, 20px cards, 28px feature panels.
- No glassmorphism, no amber glow, no gradient text. One accent per view.
- Mobile-first: 360px, 390px, 768px, 1024px, 1280px breakpoints.

### Logo and icons

- Produce a new **OddJobs** SVG lockup: orange house/magnifier mark + "Odd" (white or navy) + "Jobs" (orange), with `CONNECT · WORK · EARN` optional.
- Replace the legacy `addJobs` PNGs. Keep one source SVG and generate favicon, 192/512, maskable, and Apple touch icons from it.
- Use lucide-react for functional UI icons. Author simple filled/duotone SVG icons for the five audience cards and the four steps, matching the brochure's flat icon style. Do not mix random icon weights.

### Motion

- 150–250ms ease-out for hover, press, sheet, and tab changes.
- One orchestrated entrance on the landing page; no scroll-jacking.
- Respect `prefers-reduced-motion`; content visible by default.

### Accessibility

- WCAG 2.2 AA. Keyboard operable; visible focus ring; skip link; landmarks.
- Modal/sheet focus trap, Escape, restore focus.
- Form labels, inline errors, `aria-live` for toasts and async results.
- 44px targets; bottom nav safe-area padding.
- Contrast-checked pairs; no white-on-orange body text.
- Test with keyboard only, 200% zoom, and reduced motion.

---

## 5. Architecture

### Target stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 App Router, React 19, TypeScript strict |
| Styling | Tailwind 3.4 + CSS variables; no new UI framework |
| Auth/data | Supabase Auth, Postgres, Realtime, Storage via `@supabase/ssr` and `@supabase/supabase-js` |
| Validation | Zod schemas shared by forms and server actions |
| Hosting | Vercel, existing project and domain |
| PWA | Existing hand-written service worker, updated |
| Crawler | Existing `src/app/api/crawl/route.ts` and `src/lib/crawl/*`; keep |

### Runtime shape

```mermaid
flowchart TB
  B[Browser / PWA] -->|RSC + Server Actions| N[Next.js on Vercel]
  N -->|SSR client, cookies| A[Supabase Auth]
  N -->|SQL / RPC| P[(Postgres + RLS)]
  N -->|Storage API| S[Supabase Storage]
  B -->|Realtime WebSocket| R[Supabase Realtime]
  R --> P
  N -->|keep| C[Crawler API]
```

### App structure

```
src/
  app/
    (marketing)/
      page.tsx                 # landing
      layout.tsx
    (app)/
      layout.tsx               # app shell, bottom nav, auth-aware header
      discover/page.tsx
      jobs/page.tsx
      jobs/[id]/page.tsx
      post/page.tsx
      messages/page.tsx
      messages/[id]/page.tsx
      profile/page.tsx
      u/[handle]/page.tsx
      agreements/[id]/page.tsx
      admin/page.tsx
    auth/
      sign-in/page.tsx
      sign-up/page.tsx
      callback/route.ts
    api/crawl/route.ts         # keep
  components/
    ui/                        # button, card, chip, input, sheet, badge, empty
    jobs/                      # job card, filters, apply sheet
    messages/                  # thread, composer
    profile/                   # profile header, skills, reviews
    admin/                     # queue, dispute card
    marketing/                 # hero, audience, steps, features
  lib/
    supabase/client.ts         # browser client
    supabase/server.ts         # RSC/action client
    supabase/proxy.ts          # session refresh
    data/                      # typed queries
    actions/                   # server actions
    validation/                # zod schemas
  types/database.ts            # generated Supabase types
src/proxy.ts                   # Next.js 16 session refresh + route guard
supabase/
  migrations/
  seed.sql
  config.toml
```

### Rendering and mutations

- **Server Components** fetch initial data (jobs list, job detail, profile, messages, admin queues) with the server Supabase client.
- **Server Actions** handle create/update flows (post job, apply, accept, submit, approve, review, verify, resolve). Validate with Zod, call Supabase, `revalidatePath`, redirect or return field errors.
- **Client Components** handle interactive filters, sheets, optimistic chat, and realtime subscriptions.
- **Auth checks** use `supabase.auth.getClaims()` on the server, never `getSession()` for authorization. Next.js 16's `src/proxy.ts` refreshes cookies; the older `middleware.ts` name is deprecated.
- **No global `AppContext` monolith.** Keep a small `SessionProvider` for the current profile, unread count, and toasts; data lives with the route.
- **URL state** for filters: `/jobs?category=tutoring&barangay=tibanga&sort=newest`, so links are shareable.

### Supabase clients

- `createBrowserClient` for client components and Realtime.
- `createServerClient` with `cookies()` for RSC, server actions, and route handlers.
- `src/proxy.ts` calls `updateSession` on every request; route guards for `/post`, `/messages`, `/profile`, `/agreements`, and `/admin` land with those routes.
- Env: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or anon key). `SUPABASE_SERVICE_ROLE_KEY` only in local seed scripts, never in client code or `NEXT_PUBLIC_*`.

### Realtime and storage

- Chat: subscribe to `messages` inserts for the open conversation; optimistic send; mark read via RPC. Fallback: refresh on focus if the socket drops.
- Job lists: no realtime in MVP; revalidate on navigation and after mutations.
- Storage buckets: `avatars` (public read, owner write), `job-images` (public read, owner write), `verification-docs` (private, owner + admin). Policies keyed on the first folder segment = `auth.uid()`.
- Image uploads: avatars and one job image. If time is short, ship URL-only images and defer uploads.

### Crawler disposition

- Keep `src/app/api/crawl/route.ts` and all safety invariants in `src/lib/crawl/*`.
- Remove the landing-page "automatic career page import" marketing block: it describes a feature with no UI entry point and claims "verified IDs and escrow".
- Do not delete the crawler. It is tested behavior and a differentiator for orgs; wire it later as an admin-only import tool if scope allows.

---

## 6. Data model

### Tables

| Table | Purpose | Key columns |
|---|---|---|
| `profiles` | Public identity and role | `id` (auth.users), `handle`, `display_name`, `role`, `avatar_url`, `bio`, `barangay`, `city`, `skills`, `is_admin`, `verification_status`, `verification_kind`, `rating_avg`, `rating_count`, `completed_jobs` |
| `jobs` | Job listings | `id`, `requester_id`, `title`, `description`, `category`, `job_type`, `budget`, `budget_unit`, `barangay`, `location_text`, `is_remote`, `schedule`, `deadline`, `skills`, `image_url`, `status`, `created_at`, `search_vector` |
| `applications` | Worker proposals | `id`, `job_id`, `applicant_id`, `proposal`, `proposed_price`, `estimated_time`, `status`, unique(`job_id`,`applicant_id`) |
| `agreements` | Recorded terms and work state | `id`, `job_id` unique, `requester_id`, `worker_id`, `agreed_price`, `deadline`, `deliverables`, `revision_terms`, `payment_method`, `payment_status`, `status`, `submission_url`, `submission_notes` |
| `conversations` | Chat threads | `id`, `job_id` nullable, `created_at`, `last_message_at` |
| `conversation_participants` | Membership | `conversation_id`, `profile_id`, composite PK |
| `messages` | Chat messages | `id`, `conversation_id`, `sender_id`, `body`, `read_at`, `created_at` |
| `reviews` | Two-way ratings | `id`, `agreement_id`, `reviewer_id`, `reviewee_id`, `rating` 1–5, `comment`, unique(`agreement_id`,`reviewer_id`) |
| `saved_jobs` | Bookmarks | `profile_id`, `job_id`, composite PK |
| `verification_requests` | Student/business verification | `id`, `profile_id`, `kind`, `id_number`, `document_url`, `status`, `reviewed_by`, `reviewed_at`, `notes` |
| `disputes` | Agreement disputes | `id`, `agreement_id`, `opened_by`, `reason`, `evidence`, `status`, `resolution`, `resolved_by`, `resolved_at` |
| `reports` | Reported jobs/users | `id`, `reporter_id`, `target_type`, `target_id`, `reason`, `status`, `created_at` |

### Enums and checks

Use `text` + `check` constraints (easier to evolve than Postgres enums):

- `profiles.role`: `student`, `job_seeker`, `freelancer`, `business`, `household`.
- `profiles.verification_status`: `unverified`, `pending`, `verified`, `rejected`.
- `profiles.verification_kind`: `student_id`, `business_permit`, `none`.
- `jobs.category`: `tutoring`, `home_help`, `cleaning`, `tech_support`, `errands`, `events`, `creative`, `web_software`, `repairs`, `other`.
- `jobs.job_type`: `gig`, `part_time`, `recurring`.
- `jobs.budget_unit`: `job`, `day`, `hour`, `session`.
- `jobs.status`: `open`, `in_progress`, `completed`, `cancelled`.
- `applications.status`: `pending`, `accepted`, `rejected`, `withdrawn`.
- `agreements.status`: `draft`, `active`, `submitted`, `completed`, `disputed`, `cancelled`.
- `agreements.payment_status`: `pending`, `funded_simulated`, `released_simulated`, `refunded_simulated`, `disputed`.
- `agreements.payment_method`: `gcash`, `cash`, `bank_transfer`, `simulated`.
- `verification_requests.status`: `pending`, `approved`, `rejected`.
- `disputes.status`: `open`, `resolved`; `disputes.resolution`: `release_worker`, `refund_requester`, `split`.
- `reports.status`: `open`, `reviewed`, `dismissed`, `actioned`.

### Indexes

- `jobs (status, created_at desc)`, `jobs (category)`, `jobs (barangay)`, `jobs (requester_id)`.
- GIN on `jobs.search_vector`; GIN on `jobs.skills`.
- `applications (job_id)`, `applications (applicant_id)`.
- `messages (conversation_id, created_at)`, `conversation_participants (profile_id)`.
- `reviews (reviewee_id)`, `saved_jobs (profile_id)`, `verification_requests (status)`, `disputes (status)`.

### RLS policy matrix

| Table | Select | Insert | Update | Delete |
|---|---|---|---|---|
| `profiles` | All | Own row via trigger | Own safe columns; privileged columns blocked | No |
| `jobs` | All | `auth.uid() = requester_id` | Own job, safe columns; status via RPC | Soft cancel only |
| `applications` | Applicant or job requester or admin | Applicant, job open, not own job | Applicant withdraw; requester decision via RPC | No |
| `agreements` | Participants or admin | Via `accept_application` RPC only | Via RPC transitions only | No |
| `conversations` | Participants | Via `create_conversation` RPC | `last_message_at` via trigger | No |
| `conversation_participants` | Participant or admin | Via RPC only | No | No |
| `messages` | Participants | Participant, `sender_id = auth.uid()` | Own `read_at` only | No |
| `reviews` | All | Reviewer participant of a completed agreement | No | No |
| `saved_jobs` | Own | Own | No | Own |
| `verification_requests` | Own or admin | Own | Admin via RPC | No |
| `disputes` | Participants or admin | Participant | Admin via RPC | No |
| `reports` | Admin | Authenticated | Admin | No |

**Policy pattern** (ownership + `WITH CHECK`):

```sql
create policy "jobs_insert_own"
on public.jobs for insert
to authenticated
with check ((select auth.uid()) = requester_id);

create policy "jobs_update_own"
on public.jobs for update
to authenticated
using ((select auth.uid()) = requester_id)
with check ((select auth.uid()) = requester_id);
```

**Admin check:** a `private.is_admin()` `security definer` function with `search_path = ''`, `revoke all from public`, `grant execute to authenticated`. Policies call `private.is_admin()`. Do not use `user_metadata` for authorization.

**Privilege escalation:** revoke column-level updates on `profiles.is_admin`, `verification_status`, `rating_avg`, `rating_count`, and `completed_jobs` from `authenticated`; those columns change only through admin/RPC/trigger. Same for `jobs.status` and `applications.status` where the RPC owns the transition.

### RPCs

| RPC | Caller | Effect |
|---|---|---|
| `accept_application(application_id)` | Job requester | Accept one, reject others, set job `in_progress`, create agreement atomically |
| `submit_work(agreement_id, url, notes)` | Worker | `active` → `submitted` |
| `approve_work(agreement_id)` | Requester | `submitted` → `completed`; simulated payment release; increment completed jobs; enable reviews |
| `open_dispute(agreement_id, reason, evidence)` | Participant | `completed`/`submitted` → `disputed`; create dispute |
| `resolve_dispute(dispute_id, resolution)` | Admin | Resolve dispute; update agreement/payment; notify both parties |
| `approve_verification(request_id)` | Admin | Set profile `verified`; request `approved` |
| `reject_verification(request_id, notes)` | Admin | Set profile `rejected`; request `rejected` |
| `create_conversation(job_id, other_profile_id)` | Participant | Create or return a thread with both participants |
| `mark_messages_read(conversation_id)` | Participant | Set `read_at` for own unread messages |
| `submit_review(agreement_id, rating, comment)` | Participant | Insert review; recompute reviewee rating |

RPCs are `security invoker` unless they must cross RLS boundaries; if `security definer`, pin `search_path`, check `auth.uid()` inside, keep them in a private schema, and revoke public execute.

### Seed data

- 12–16 jobs across all 10 categories and 6–8 Iligan barangays (Tibanga, Poblacion, Hinaplanon, Santiago, San Miguel, Tubod, Del Carmen, Suarez).
- 8–10 profiles: 3 students, 2 freelancers, 2 businesses, 2 households, 1 admin.
- Mock-brochure jobs included: Math Tutor ₱300/session, Cleaning ₱500/day, Event Assistant ₱350/day, Tech Support ₱400/visit.
- 6–8 reviews, 3 verification requests (2 pending, 1 approved), 2 disputes, 1 completed agreement.
- All names, businesses, quotes, and payouts are synthetic and labeled demo data in the seed README and UI where they appear.
- Deterministic UUIDs for demo accounts so quick-start links and screenshots are stable.

### Migration and rollout

Greenfield schema; no existing rows. Migration-check result:

1. **Lock risk:** none. New tables and indexes only.
2. **Backfill:** none.
3. **Deploy order:** schema + RLS + seed first; app switch second. The current app can keep running on localStorage until the new routes are ready.
4. **Data loss:** none; localStorage demo data is intentionally discarded. Export a sample if needed for screenshots.
5. **Rollback:** drop the new Supabase project or revert the migration in a preview project; the current app remains deployable from the previous commit.
6. **RLS:** every new table gets policies and a deny-path test before the app uses it.
7. **Verification:** `select` as anon/authenticated/user A/user B/admin; `get_advisors`; generated types match.

Use `supabase migration new`, never hand-invent filenames. Run `supabase db advisors` or MCP `get_advisors` after schema changes. Pin `@supabase/supabase-js` and `@supabase/ssr` versions and commit the lockfile.

---

## 7. Screen specs

### Landing `/`

**Job:** persuade a first-time visitor that OddJobs is the local place to find or post work.
**Mode:** Persuade.

- Navy field. Top bar: OddJobs logo, links to Jobs, How it works, Sign in, orange "Post a job" button.
- Hero: eyebrow "ILIGAN CITY · MSU-IIT", headline "Work nearby. Hire locally.", subcopy from the brochure, primary "Find nearby jobs", secondary "Post a job". Right: a real phone-frame preview of the app showing a live mini job list (not a static screenshot), using seed data.
- Audience strip: five cards — Students, Job seekers, Skilled freelancers, Local businesses, Households.
- Four steps: Discover, Connect, Work, Earn, with the brochure's copy.
- Features: six cards (location discovery, posting/applications, skill profiles, chat, agreement workspace, ratings).
- Trust: four items (student verification, two-way reviews, recorded agreements, admin moderation) + prototype notice.
- Final CTA: "Find work nearby" / "Hire locally".
- Footer: brand, tagline, links, "Demo prototype — payments simulated".
- No fake metrics, no fake testimonials, no "hundreds of students".

### Discover `/discover`

**Job:** return a signed-in user to relevant nearby work.
**Mode:** Operate.

- Greeting + barangay chip ("Tibanga, Iligan").
- Search bar with "Find nearby jobs".
- Four category tiles from the brochure (Tutoring, Home Help, Cleaning, Tech Support) + "All categories".
- "Nearby jobs" list: 4–6 job cards, "See all" to `/jobs`.
- "Recommended for you": jobs matching the user's skills; empty state if no skills.
- "Your activity": active application, unread messages, agreement needing action.
- Loading skeletons; empty state with "Post a job" and "Browse all jobs".

### Jobs `/jobs`

**Job:** find and filter work.
**Mode:** Operate.

- Search input, category pills, filter sheet (barangay, budget range, job type, remote, sort).
- Result count and active filter chips.
- Job cards: white card, category chip, title, requester, budget/unit, barangay, posted time, save, Quick Apply.
- Sort: newest, budget high/low, nearest (same barangay first).
- Empty state: "No jobs match. Try another barangay or clear filters."
- Pagination: "Load more" (20 per page), not infinite scroll.
- URL params for every filter.

### Job detail `/jobs/[id]`

- Breadcrumb, title, category, budget, barangay, schedule, deadline, posted time.
- Description, skills, image.
- Requester card: avatar, name, role, verification, rating, "Message".
- Safety note: "Keep communication and agreements in OddJobs. Payments are arranged directly and are not protected by OddJobs."
- Apply CTA opens a sheet: proposal, proposed price, estimated time; validation; success state.
- Save/share; similar jobs.
- Logged-out apply → sign-in with return URL.

### Post `/post`

- Auth gate.
- Form sections: What (title, category, description, skills), Where (barangay, location detail, remote), When (schedule, deadline), Budget (amount, unit), Photo (optional).
- Live preview card; publish button.
- Validation with inline errors; success redirects to the job with a toast.
- Copy: "Post a job in a minute. You can edit or cancel it later."

### Messages `/messages` and `/messages/[id]`

- List: avatar, name, job title, last message, time, unread badge.
- Thread: header with other person and job context card; messages; composer; send; realtime; read state.
- Empty state: "No messages yet. Message a requester from a job or profile."
- RLS: participants only; no cross-thread leakage.
- Report/block: optional; if cut, keep a "Report" link to admin.

### Profile `/profile` and `/u/[handle]`

- Header: avatar, name, role, barangay, verification badge, rating, completed jobs.
- Actions: Edit profile, Share, Message (public), Admin (if admin).
- Tabs: Overview (bio, skills, availability), Reviews, Jobs (posted/applied), Agreements.
- Verification card: student ID or business permit; status; "Demo verification" label.
- Public profile hides private actions and contact data.
- Empty states for no reviews/jobs.

### Agreements `/agreements/[id]`

- Job summary, parties, price, deadline, deliverables, revision terms.
- Status timeline: Draft → Active → Submitted → Completed / Disputed.
- Payment status labeled **Simulated**: "Payment tracking is a demo. OddJobs does not hold or move money."
- Actions by role: worker submits work; requester approves; either opens a dispute; both review after completion.
- Admin view: evidence and resolution controls.

### Admin `/admin`

- Guard: `is_admin`, otherwise redirect/404.
- Metrics: open jobs, applications, active agreements, pending verifications, open disputes.
- Verification queue: approve/reject with notes.
- Disputes: agreement context, evidence, resolution (release/refund/split) with confirmation.
- Reports: job/user reports; dismiss or action.
- Audit log: who changed what, when.
- No Business Model Canvas in the product UI; keep course material in `docs/`.

### Auth and onboarding

- `/auth/sign-in`: email/password, "Forgot password", demo quick-start (Student, Requester, Admin).
- `/auth/sign-up`: name, email, password, role, barangay; then onboarding for skills/bio.
- Disable email confirmation for the course demo; document re-enabling for production.
- Error states: invalid credentials, unconfirmed email, rate limit, network.
- Demo accounts are seeded; credentials are public by design and labeled demo-only.

### PWA and offline

- Manifest: name "OddJobs", short_name "OddJobs", theme `#071B33`, background `#071B33`, new icons.
- Service worker: cache-first immutable assets; stale-while-revalidate navigations; never cache Supabase or `/api/*`; offline fallback.
- Bump `CACHE_VERSION` when cached assets change.
- Install prompt optional; "Add to home screen" hint on mobile.

---

## 8. Content realignment

### Copy deck

| Element | Copy |
|---|---|
| Brand | OddJobs |
| Tagline | CONNECT · WORK · EARN |
| Hero | Work nearby. Hire locally. |
| Hero subcopy | A local marketplace connecting students, skilled individuals, and nearby employers through flexible work opportunities. |
| Primary CTA | Find nearby jobs |
| Secondary CTA | Post a job |
| Audience heading | Opportunities for everyone |
| Steps heading | Four simple steps |
| Trust heading | Built on trust |
| Prototype notice | OddJobs is a course prototype. Accounts, job posts, messages, and agreements use a shared demo database. Payments, escrow, and ID verification are simulated. |
| Payment label | Simulated payment tracking — OddJobs does not hold or move money. |
| Empty jobs | No jobs near you yet. Try another barangay or post the first one. |
| Empty messages | No messages yet. Start from a job or a profile. |
| Error | Something went wrong. Try again, or refresh the page. |

### Claims audit

| Current claim | Action | Replacement |
|---|---|---|
| "Platform escrow" | Remove or label | "Simulated payment tracking" |
| "100% guaranteed" | Remove | No guarantee; payment arranged directly |
| "₱240K+ paid to students" | Remove | No payout metric |
| "100% verified institutional IDs" | Qualify | "Student verification (demo)" |
| "0% escrow default rate" | Remove | No such metric |
| "Join hundreds of MSU-IIT students" | Remove | "Built for the Iligan community" |
| "Binding terms" | Qualify | "Recorded agreement (demo)" |
| "Escrow released" | Qualify | "Payment marked complete (simulated)" |
| Fake testimonials with payouts | Remove from landing; label any in-app demo review | "Demo review" badge |
| Crawler "backed by verified IDs and escrow" | Remove landing block | No claim; crawler stays API-only |

### Brochure update

The mock brochure's prototype notice says production authentication and a shared backend are future work. After Supabase, that is no longer true.

- Update `docs/brochure/oddjobs-brochure.html` notice: "Accounts, job posts, messages, and agreements use a shared demo database. Payments, escrow, and ID verification are simulated."
- Regenerate `oddjobs-brochure.pdf` and `oddjobs-brochure-preview.png`; update `docs/brochure/README.md`.
- Keep the mock images as design references, not final copy. Do not ship a PDF that contradicts the app.
- Update `oddjobs/AGENTS.md` and `oddjobs/README.md`: new routes, Supabase setup, env vars, migrations, RLS rules, demo accounts, and the fact that a backend now exists.

---

## 9. Phases

Estimates assume one developer. They are estimates, not commitments.

| Phase | Scope | Estimate |
|---|---|---|
| 0. Align and scaffold | PRODUCT.md, logo, tokens, Supabase project, clients, route shell | 1–2 days |
| 1. Data foundation | Schema, RLS, RPCs, storage, seed, generated types, RLS tests | 3–5 days |
| 2. Marketplace core | Landing, discover, jobs, detail/apply, post, auth, profile basics | 4–6 days |
| 3. Connect and work | Messages/realtime, agreements, reviews, profile tabs, public profiles | 4–6 days |
| 4. Trust and admin | Verification, disputes, reports, moderation, demo accounts | 2–3 days |
| 5. Polish and launch | Visual QA, a11y, performance, PWA, SEO, docs, E2E, deploy | 3–4 days |

**Total:** roughly 17–26 working days full-time, or 6–8 weeks part-time. If the course deadline is tighter, use the minimum shippable path below.

### Phase 0 — Align and scaffold

- Confirm `PRODUCT.md`; choose display font (Poppins vs Montserrat) against the logo.
- Produce the OddJobs SVG lockup and icon set; generate favicons/PWA icons.
- Create the Supabase project `oddjobs` in `ap-southeast-2` under the free org. Cost: $0 on the free tier.
- Add `@supabase/supabase-js`, `@supabase/ssr`, `zod`; pin versions; commit lockfile.
- Add `src/lib/supabase/{client,server,proxy}.ts`, `src/proxy.ts`, and `.env.example`.
- Create the route shell and design tokens; remove glass/glow helpers from new components.
- Add a health check that proves the browser and server clients connect.

**Acceptance:** app runs; session cookie refresh works; new tokens visible; no old amber classes in new shell; logo renders at 24/40/160px.

### Phase 1 — Data foundation

- Write migrations for all tables, constraints, indexes, triggers, RLS policies, and RPCs.
- Create storage buckets and policies.
- Write `seed.sql` with deterministic demo data.
- Generate `src/types/database.ts`.
- Write RLS deny-path tests: user A cannot update user B's job; non-admin cannot approve verification; non-participant cannot read messages; user cannot set `is_admin`; anonymous cannot insert jobs.
- Run `get_advisors`; fix security and performance findings.

**Acceptance:** seed data visible through anon/authenticated clients per policy; RLS tests pass; no service key in client bundle; advisors clean.

### Phase 2 — Marketplace core

- Landing page rebuilt to the brochure story.
- `/discover`, `/jobs`, `/jobs/[id]`, `/post` with search, filters, apply, and post flows.
- Auth pages, sign-up onboarding, demo quick-start.
- Profile basics: header, edit, verification status.
- Server actions with Zod validation; loading/empty/error states.

**Acceptance:** a new user can sign up, browse, filter, view, apply, and post; data survives reload and appears for another account; mobile layout matches the mock; no false claims.

### Phase 3 — Connect and work

- Messages list and thread with Realtime; start from job/profile.
- Agreement creation from accepted application; submit/approve/dispute; simulated payment labels.
- Reviews after completion; rating aggregation.
- Profile tabs: reviews, jobs, agreements; public profile.
- Notifications: unread message badge; agreement action badge.

**Acceptance:** two accounts can chat in real time; requester accepts an application and an agreement is created atomically; worker submits; requester approves; both can review; RLS blocks outsiders.

### Phase 4 — Trust and admin

- Verification requests: student ID/business permit upload, admin approve/reject.
- Admin dashboard: metrics, queue, disputes, reports, audit log.
- Seed demo scenarios: one pending verification, one open dispute, one completed agreement.
- Role guard and 404 for non-admins.

**Acceptance:** admin can clear the queue and resolve a dispute; non-admin cannot access `/admin` or call admin RPCs; every action is attributable.

### Phase 5 — Polish and launch

- Visual QA against the mock at 360/390/768/1280; fix spacing, type, and color drift.
- Accessibility pass: keyboard, focus, contrast, labels, reduced motion.
- Performance: server-rendered lists, image sizes, font subset, bundle check.
- PWA: manifest, icons, theme, service worker, offline page.
- SEO/OG: metadata, share images, job structured data if useful.
- Content truth pass: claims audit, prototype notice, brochure/PDF, README/AGENTS.
- E2E smoke tests: sign in, post, apply, accept, message, approve, review, admin verify.
- Generate `oddjobs/DESIGN.md` from the built system (tokens, components, states, motion), not from the plan.
- Deploy to Vercel; verify env vars, auth redirects, and production smoke.

**Acceptance:** `npx tsc --noEmit`, `npm run lint`, `npm run build` pass; E2E smoke passes; Lighthouse mobile ≥ 90 performance/accessibility/best practices; production demo works from a fresh browser.

### Minimum shippable path

If time runs short, ship in this order:

1. Brand + landing + jobs + job detail + post + auth + profile.
2. Supabase schema/RLS for profiles, jobs, applications, saved jobs.
3. Messages (can be polling instead of Realtime).
4. Agreements + reviews.
5. Admin verification/disputes.
6. Image uploads, reports, password reset, PWA polish.

Cut first: Swipe deck, crawler UI, reports, image uploads, password reset, public profile, similar jobs. Do not cut: RLS, demo accounts, prototype notice, mobile layout, build gates.

---

## 10. QA and launch

### Required gates

```bash
cd oddjobs
npx tsc --noEmit
npm run lint
npm run build
```

### Database gates

- RLS deny-path tests for every table with a policy.
- `get_advisors` clean (security and performance).
- Generated types match the schema.
- Seed script is idempotent; demo accounts exist after reset.
- No `service_role` key in client code, `NEXT_PUBLIC_*`, or the repo.

### Browser gates

- Playwright smoke: sign in as demo worker, browse, apply; sign in as demo requester, post, accept, message; admin verify; review.
- Manual: 360px, 390px, 768px, 1280px; keyboard only; reduced motion; slow 3G.
- PWA install and offline fallback.

### Deployment

- Vercel env: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
- Supabase Auth site URL: production domain; redirect URLs for localhost and Vercel previews.
- Disable email confirmation for the demo; document how to re-enable.
- Free-tier projects pause after inactivity; wake the project before a demo, or add a scheduled keep-alive ping.
- Deploy schema first, app second. Keep the previous Vercel deployment as rollback.
- Tag the release; record the Supabase migration version in the release notes.

### Rollback

- App: promote the previous Vercel deployment.
- Database: new project, so rollback is dropping/recreating; for later changes, write down migrations and test them in a preview project.
- Auth: demo accounts can be re-seeded; no real user data to preserve.

---

## 11. Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Supabase free-tier pause | Demo unavailable | Wake before demo; keep-alive ping; local fallback seed; document |
| RLS mistake exposes data | Severe trust/security failure | Deny-path tests, advisors, no service key client, review every policy |
| Auth friction for graders | Cannot demo | Seeded demo accounts, email confirmation off, quick-start buttons |
| Scope creep | Missed deadline | Phase gates, minimum shippable path, cut list |
| White-on-orange contrast | Accessibility failure | Navy text on orange; test contrast |
| False payment/escrow claims | Credibility and course risk | Claims audit, simulated labels, brochure update |
| Realtime chat complexity | Bugs, time sink | 1:1 only, optimistic UI, polling fallback |
| Visual drift from mock | Brand inconsistency | Token-based components, screenshot comparison, no ad-hoc classes |
| Crawler claims without UI | Misleading marketing | Remove landing block; keep API; wire later |
| Migration ordering | Broken deploy | Schema first, app second, preview project, rollback plan |
| Font/logo mismatch | Brand looks generic | Recreate logo as SVG; compare display font against lockup |

---

## 12. Open decisions

1. **Supabase org:** create `oddjobs` under the existing free `EduCCTV` org, or create a new OddJobs org? Recommendation: new project under the existing org; rename later if needed.
2. **Display font:** Poppins vs Montserrat. Decide by comparing the wordmark and uppercase headings against the mock.
3. **Landing vs app home:** keep `/` public and add `/discover` for signed-in users, or send signed-in users to `/jobs`? Recommendation: `/discover`.
4. **Demo accounts:** keep after the course, or remove before public launch? Recommendation: keep for the course, gate behind a `DEMO_MODE` flag.
5. **Image uploads:** avatars + one job image now, or URL-only? Recommendation: uploads for avatars; URL-only for job images until Phase 5.
6. **Reports:** include job/user reporting in MVP, or defer? Recommendation: defer if time; disputes cover the core.
7. **Crawler:** keep API-only, or add an admin import tool? Recommendation: API-only for this revamp.
8. **Brochure update:** update the PDF now or after the app ships? Recommendation: after the app copy is final, before the course submission.

---

## 13. Definition of done

- A new user can sign up, choose a role, set a barangay and skills, and land in the app.
- A requester can post a job with category, budget, barangay, schedule, and skills.
- A worker can search/filter, view a job, apply, and message the requester.
- A requester can accept an application; an agreement is created with terms.
- A worker can submit work; a requester can approve; both can review.
- An admin can approve a verification and resolve a dispute; non-admins cannot.
- All data is shared through Supabase and protected by RLS.
- The UI matches the brochure identity at mobile and desktop sizes.
- No surface claims real payments, escrow, or verification.
- The prototype notice is visible on the landing page and payment surfaces.
- `tsc`, `lint`, `build`, RLS tests, and E2E smoke pass.
- The brochure PDF, README, AGENTS.md, and PRODUCT.md match the shipped app.
