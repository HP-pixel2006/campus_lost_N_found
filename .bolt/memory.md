# Project memory

## Product intent & audience

- **Campus Lost and Found** — full-stack web app for students/staff to report lost or found campus items, browse a shared feed, get automatic matches, and coordinate returns via private chat.
- Audience: college students; report flow optimized for quick posting, verification, and safe meetups.
- Key features: Smart Match (lost↔found matching), 15-day auto-expiry on posts, privacy-first in-app chat, photo upload.

## Brand personality & voice

- Premium, modern, "high-end" feel — not generic/cookie-cutter; playful-but-trustworthy campus utility.
- Privacy-first tone: UI communicates that contact details stay hidden; ownership verification happens in-app.

## Visual design & UX direction

- Palette: Deep Midnight Navy `#0B0F19` bg, frosted glassmorphism cards `rgba(255,255,255,0.05)`, Electric Indigo `#6366F1` primary, Emerald Mint `#10B981` = "Found", Coral Amber `#F59E0B` = "Lost".
- 3D hero: react-three-fiber scene — glowing wireframe sphere with orbiting stylized campus items (backpack, keys, laptop, ID card); scene tilts toward mouse, hovered items glow brighter.
- Motion: Lenis inertial scrolling; Framer Motion staggered reveals, magnetic hover buttons, springy card/modal transitions, shared-element layout transitions on item cards; subtle grain overlay.
- Components: item cards with "Expires in N days" countdown badge and glowing "Smart Match %" badges; 3-step report drawer (type → details → photo w/ live preview); glassmorphic auth modal; in-app chat drawer with privacy notice.
- **Mobile UX**: hamburger menu in header (slide-out panel with nav links, Dashboard/Sign In, live-records indicator); app name shrinks to avoid overflow; proper viewport meta with dark status-bar color and notched-phone support; cards, report drawer, and chat go full-width on phones; buttons stack vertically. PWA-style "Add to Home Screen" suggested as install path; native app considered out of scope.
- Stack: React + Vite, MUI with custom theme, `@react-three/fiber` + `drei`, Framer Motion, Lenis, `lucide-react` icons (named imports from package root — deep imports caused type errors). TS scaffold; `@/` alias to `src/`.

## Decisions, constraints & rationale

- **Supabase backs auth, posts, chat messages, and image uploads**; data shared across all users/devices. Obsolete local-storage DB, seed files, and mock data layer removed.
- Supabase tables: `profiles`, `items`, `chat_messages`; storage bucket for item photos with signed-in-only write access.
- Row-level security on all tables; write policies owner-scoped — users edit/delete only their own posts/messages.
- Real Supabase Auth (sign-up/sign-in); no credentials stored in browser. Never record passwords/tokens in memory or docs.
- Chat polls the server every few seconds (no websockets yet); contact details never exposed publicly.
- Smart Match engine (`smartMatch.js`) unchanged: keyword overlap, category, location, description similarity → percentage score shown as badges + "Smart Matches" tab.
- 15-day expiry: creation timestamp per post; housekeeping on load hides/archives older posts; countdown badge per card.
- Context API is async (loading states, async sign-in/sign-out). Build and typecheck pass.
- **Deployment**: live at `https://campus-lost-and-foun-e8iq.bolt.host`; works in mobile browsers, shared DB across devices. Mobile-first polish pass completed (see Visual design).

## Open questions & assumptions

- Auto-archived items are hidden rather than deleted — confirm whether they should be permanently purged after 15 days.
- Chat polling; consider Supabase Realtime for websockets.
- Email verification / password reset flows: confirm whether Supabase Auth defaults are enabled and sufficient.
- Verify image size/format limits on the storage bucket meet user expectations.
- Native app packaging (App Store/Play Store) not requested — add-to-home-screen is the current mobile install path.