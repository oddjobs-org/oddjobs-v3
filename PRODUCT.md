# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Students at MSU-IIT** looking for flexible work around classes: tutoring, errands, events, design, tech help.
- **Job seekers and skilled freelancers in Iligan** offering services beyond campus: cleaning, repairs, tech support, creative work.
- **Local businesses** that need reliable short-term or recurring help and cannot justify a full-time hire.
- **Households and community members** who need extra hands for cleaning, moving, tutoring, or repairs.
- **Admins/moderators** who review verification requests, disputes, and reported content.

The launch community is MSU-IIT and nearby Iligan barangays. The product is not limited to students.

## Product Purpose

OddJobs is a hyperlocal job marketplace for Iligan City, launching at MSU-IIT. It helps people discover nearby work, agree on terms, communicate, and build trust in one place instead of scattered Facebook groups and Messenger threads.

Success means a worker can find and apply to a nearby job in minutes, a requester can post and hire with clear terms, and both sides can coordinate through a recorded agreement, messages, and reviews.

## Positioning

Hyperlocal, community-first, mobile-first. Unlike national freelancing platforms, OddJobs is built around nearby work, local barangays, campus/community trust, and low-friction posting. The product's claim is local relevance and a clear record of the work, not global scale or financial protection.

## Operating Context

- Mobile-first web app/PWA; most users arrive on a phone, often on campus or around Iligan.
- Connectivity can be intermittent; the app must stay usable on slow connections.
- Payments happen offline or through GCash/cash; OddJobs does not move money.
- Work ranges from one-off gigs to part-time and recurring jobs.
- The project is a BCA172 Technopreneurship course MVP, demonstrated to faculty and classmates.
- Seed/demo content is synthetic and must be labeled as such.

## Capabilities and Constraints

- Supabase Auth, Postgres, Realtime, and Storage provide accounts and shared data.
- Job posting, search/filter by category and barangay, applications, agreements, messages, reviews, verification requests, disputes, and admin moderation.
- **Payments and escrow are simulated only.** No payment gateway, no real money movement, no financial guarantee.
- **Student verification is an admin-reviewed demo workflow.** No integration with university records.
- Location is barangay-based; no maps or GPS in the MVP.
- English only at launch.
- Single city (Iligan) at launch.
- PWA only; no native iOS/Android apps.
- The existing career-page crawler API may remain, but it is not a core user-facing feature.

## Brand Commitments

- Name: **OddJobs** (capital O, capital J). The legacy "addJobs"/"oddJobs" spellings are retired.
- Tagline: **CONNECT · WORK · EARN**.
- Palette: navy `#071B33`, orange `#FF8A1E`, white `#FFFFFF`; supporting mist `#F2F6FA`, cream `#FFF7ED`, muted `#4C5D73`.
- Logo: house + magnifier mark with the OddJobs wordmark, to be produced as SVG from the mock brochure.
- Voice: direct, local, optimistic, plain. No hype, no fake metrics, no unlabeled claims.
- The mock brochure (`docs/brochure/oddjobs-brochure-mock-outside.png` and `-inside.png`) is the visual north star.

## Evidence on Hand

- Mock brochure images: `docs/brochure/oddjobs-brochure-mock-outside.png`, `docs/brochure/oddjobs-brochure-mock-inside.png`.
- Existing brochure source, PDF, and preview: `docs/brochure/`.
- Legacy logo files: `oddjobs/public/logo-*.png` (old addJobs mark; replace).
- Existing synthetic seed data: `oddjobs/src/data/mockData.ts`.
- No real users, testimonials, payments, partnerships, or university integrations. Do not fabricate them.

## Product Principles

1. **Nearby first.** Location and local relevance shape discovery.
2. **Trust through clarity.** Profiles, recorded terms, reviews, and moderation; label everything simulated.
3. **Low friction.** Post or apply in minutes on a phone.
4. **Community over scale.** Iligan and MSU-IIT launch context, local language and rhythms.
5. **Honest prototype.** Never claim real payments, escrow, or verification that do not exist.

## Accessibility & Inclusion

- WCAG 2.2 AA target.
- Keyboard operable; visible focus; 44px minimum targets; reduced-motion support.
- Contrast-safe orange buttons: navy text on orange (`7.34:1`); white on orange (`2.36:1`) is not allowed for normal text.
- Plain language; works on low-end Android and slow connections.
