# Campus Lost and Found

A modern full-stack web app for reuniting students with their lost belongings on campus — built with React + Vite, Material UI, Three.js, Framer Motion, and Lenis.

## Features

- **Interactive 3D hero** — a glowing wireframe sphere orbited by stylized campus essentials (backpack, keys, laptop, ID card) that reacts to your mouse, built with `@react-three/fiber` + `drei`.
- **Buttery scrolling** — Lenis inertial smooth scrolling across the landing page.
- **Physics-based animations** — Framer Motion staggered reveals, magnetic buttons, shared-layout card transitions, and springy modals.
- **Auth** — glassmorphic sign in / sign up with college email + student ID (mock database layer, swappable for Supabase/Firebase).
- **15-day retention** — every post carries a creation timestamp, shows an "Expires in N days" badge, and is automatically archived/hid after 15 days.
- **Reporting** — a 3-step drawer to report lost or found items with photo upload and live preview.
- **My Posts dashboard** — edit, resolve/claim, or delete your reports; see your chat threads.
- **Smart Match engine** — keyword, category, and location similarity scoring pairs lost reports with found items and shows a glowing "87% Smart Match" badge, plus a dedicated Smart Matches tab.
- **Private in-app chat** — message the finder or owner through a real-time style chat drawer. No phone numbers or emails are ever exposed.

## Getting started

```bash
npm install
npm run dev
```

Open the printed local URL in your browser. The app seeds demo accounts and realistic items on first load.

### Demo accounts

All demo accounts use the password `campus123`:

| Name        | Email                     | Student ID |
| ----------- | ------------------------- | ---------- |
| Jordan Patel| jordan.patel@campus.edu   | S10234     |
| Maya Chen   | maya.chen@campus.edu      | S10458     |
| Sam Rivera  | sam.rivera@campus.edu     | S10877     |
| Priya Nair  | priya.nair@campus.edu     | S11032     |
| Alex Osei   | alex.osei@campus.edu      | S11419     |

Or create your own account through the Sign Up tab.

## Project structure

```
src/
├── components/     # Navbar, HeroScene (3D), ItemCard, drawers, modals
├── pages/          # HomePage (hero, feed, how-it-works), DashboardPage
├── context/        # AppContext (auth + items state)
├── services/       # database.ts (storage layer), seedData.ts (demo data)
├── utils/          # types.ts, smartMatch.ts, useLenis.ts
└── theme.ts        # MUI dark glassmorphism theme
```

## Swapping the mock database

All persistence flows through `src/services/database.ts`, which currently uses
`localStorage`. To move to a real backend (Supabase, Firebase), replace the
function bodies in that one file with API calls — the rest of the app is
agnostic to the storage layer.

## Data retention

Posts older than 15 days (`RETENTION_DAYS` in `src/utils/types.ts`) are purged
on app load and hidden from the feed. Adjust the constant to change the policy.
