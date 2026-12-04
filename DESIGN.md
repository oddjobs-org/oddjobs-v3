# OddJobs Design System

Generated from the built v3 interface, not from the legacy mock.

## Brand

| Token | Value | Use |
|---|---|---|
| Navy | `#071B33` | Page background, dark surfaces, primary text on orange |
| Orange | `#FF8A1E` | Primary action, active nav, focus ring, icon tiles |
| Orange soft | `#FFB25E` | Hover for orange actions |
| Mist | `#F2F6FA` | Secondary backgrounds, chips |
| Muted | `#4C5D73` | Body copy on white |
| Line | `rgba(7,27,51,0.14)` | Borders on white |
| Line light | `rgba(255,255,255,0.18)` | Borders on navy |
| White | `#FFFFFF` | Cards |

The identity is flat and brochure-led. Do not add glassmorphism, glows, or
amber gradients to new surfaces.

## Typography

| Role | Family | Weight |
|---|---|---|
| Display / headings | Montserrat | 600, 700, 800 |
| Body / UI | Inter | 400, 500, 600, 700 |

- Page title: `font-display text-3xl font-extrabold tracking-tight`
- Section title: `font-display text-2xl font-bold`
- Card title: `font-display text-lg font-bold`
- Eyebrow: `text-xs font-semibold uppercase tracking-[0.18em] text-brand-orange`
- Body on white: `text-sm leading-6 text-brand-navy/80`
- Muted metadata: `text-xs text-brand-muted`

## Layout

- App shell: `max-w-5xl`, horizontal padding `px-4`, bottom padding `pb-28`
  for the fixed navigation.
- Page rhythm: `space-y-6`; card grids `gap-3` or `gap-4`.
- Mobile first. Test at 360, 390, 768, and 1280 CSS pixels.
- Bottom navigation: five destinations; the center Post action is a floating
  orange circle.
- Admin and profile sub-navigation use horizontal scroll tabs, not a second
  bottom bar.

## Components

### Card

`rounded-2xl border border-brand-line bg-white p-5 text-brand-navy shadow-card`

Dark utility panels use `rounded-2xl border border-brand-lineLight bg-white/5
p-5 text-white`.

### Button

| Variant | Style |
|---|---|
| Primary | Orange background, navy text, hover orange-soft |
| Secondary | White background, navy text, hover mist |
| Ghost | Transparent, white text, hover white/10 |

All buttons: `rounded-xl`, `font-semibold`, min height 36/44/48 px by size,
visible `focus-visible:ring-2 ring-brand-orange`.

### Badge

Pill, `text-xs font-semibold`, tones: neutral (mist), orange (orange/15),
success (emerald 100/900), warning (amber 100/950).

### Inputs

- Height 44 px, `rounded-xl`, white background, line border.
- Focus: orange border plus `ring-2 ring-brand-orange/30`.
- Errors: red border, red helper text, `aria-invalid`, `aria-describedby`.
- Labels always visible; placeholders are examples, not labels.

### Empty states

Every queue and list has an explicit empty card. Do not render a blank section.

## States

- **Loading:** route-level `loading.tsx`; buttons use `SubmitButton` with a
  pending label.
- **Error:** route-level `error.tsx`; form errors are inline with
  `role="alert"`.
- **Success:** inline green panel or a query-string banner after a redirect.
- **Disabled:** 50% opacity, pointer events off.
- **Pending review:** warning badge.
- **Verified / approved:** success badge.
- **Rejected / disputed:** warning badge and reviewer notes when available.

## Motion

- Use transitions for color, border, and hover only.
- No entrance animation on data views.
- No parallax or scroll-jacking.
- Respect reduced motion; do not add motion that carries meaning.

## Admin surfaces

- Navy page background with white queue cards.
- Metrics use dark panels with orange values.
- Queue tabs mirror the profile tabs.
- Destructive or negative actions stay secondary and require notes.
- Audit entries are read-only; never add edit controls.
- Document links open in a new tab and expire after one hour.

## Copy rules

- Sentence case.
- No exclamation marks.
- No emoji in product UI.
- Say “job” or “gig”; do not call a payment real, protected, or escrowed.
- Label simulated payment and verification states.
- Use “member” when the person may be a student, freelancer, business, or
  household.
