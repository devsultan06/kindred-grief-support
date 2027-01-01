# Kindred: AI Companion & Grief Support Platform (Frontend Prototype)

Kindred is a **frontend-only, interactive prototype** of a web-based emotional support platform. It pairs a gentle AI companion (for non-bereaved members) with human counselling (for everyone), and enforces a product policy that **bereaved members are always routed to human support, never to the AI**.

> ⚠️ Everything runs on **mock data and simulated services** stored in your browser's `localStorage`. There is no backend, no real database, no real authentication and no real AI model. This is not a clinically validated safety system and must not be used with real users.

---

## 1. Technologies

| Area | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router) with `proxy.ts` edge route protection |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS 3 with custom design tokens (`tailwind.config.ts`) |
| Data layer | TanStack React Query 5 over mock services |
| Forms | React Hook Form + Zod |
| Charts | Recharts |
| Motion | Framer Motion |
| Icons | Lucide React |
| Fonts | DM Sans (UI), Inter (utility), Fraunces (editorial headings) via `next/font` |

The folder conventions follow the CropHouse platform: route groups in `app/`, domain-grouped `components/`, `lib/{auth,hooks,query,validations}`, `*.service.ts` services, shared `types/`, CropHouse-style `lib/pagination.ts` and a numbered table pager.

## 2. Getting started

Requires Node.js 20+.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run start      # serve the production build
npm run typecheck  # TypeScript only
npm run lint       # ESLint (Next.js core-web-vitals + TypeScript rules)
```

Fonts are downloaded by `next/font` at build time, so the first build needs internet access.

## 3. Demo credentials

| Role | Email | Password | Lands on |
| --- | --- | --- | --- |
| Non-bereaved member | `user@example.com` | `User123!` | `/dashboard` (AI + counselling) |
| Bereaved member | `bereaved@example.com` | `Bereaved123!` | `/dashboard` (counselling only) |
| Administrator | `admin@example.com` | `Admin123!` | `/admin/dashboard` |
| Counsellor | `counsellor@example.com` | `Counsellor123!` | `/counsellor/dashboard` |

Each login screen also has one-click "Demo accounts" buttons. Member accounts sign in at `/login`, admins at `/admin/login` and counsellors at `/counsellor/login`. Using the wrong portal shows a clear error.

## 4. Routes

**Public:** `/`, `/about`, `/how-it-works`, `/login`, `/register`, `/forgot-password`

**Member (role `user`):** `/dashboard`, `/dashboard/profile`, `/dashboard/ai-companion` *(non-bereaved only)*, `/dashboard/counselling`, `/dashboard/counselling/[id]`, `/dashboard/safety`

**Admin:** `/admin/login`, `/admin/dashboard`, `/admin/users`, `/admin/users/[id]`, `/admin/counsellors`, `/admin/sessions`, `/admin/settings`

**Counsellor:** `/counsellor/login`, `/counsellor/dashboard`, `/counsellor/sessions`, `/counsellor/sessions/[id]`

## 5. User classifications & permissions

| Service | Non-bereaved | Bereaved |
| --- | --- | --- |
| AI companion | ✅ | ❌ (redirected to `/dashboard/safety`) |
| Human counselling | ✅ | ✅ |
| Conversation history | ✅ | ✅ |
| Profile management | ✅ | ✅ |

The policy lives in **one file**, `lib/auth/permissions.ts`:

- `canAccessAI(user)`, `canAccessCounselling(user)`, `getUserPermissions(user)`
- `enforceUserPermissions(user, pathname)` returns `{ allowed }` or `{ redirectTo, reason }`

It is applied in four independent layers, so hiding a nav link is never the only protection:

1. **Edge:** `proxy.ts` reads the mock session cookie and redirects before any page renders (this covers direct URL entry such as a bereaved user typing `/dashboard/ai-companion`).
2. **Client route guard:** `components/auth/RoleGuard.tsx` re-runs the same policy on every navigation.
3. **Page:** the AI companion page refuses to render without `canAccessAI`.
4. **Service:** the AI and counselling services re-load the account from storage on every call and throw if it is bereaved, deactivated or not a participant. An edited browser session object is not enough to bypass them. Admins can also switch the AI companion off for everyone in Settings.

Members cannot change their own classification (only an admin can), and self-registration can only create member accounts.

## 6. Mock data architecture

```
data/seed.ts, data/counsellors.ts   Seed users, counsellors, sessions, messages, AI chats, activity
lib/storage/db.ts                   localStorage "database" (auto-seeds, versioned, resettable)
lib/auth/session.ts                 Simulated session (localStorage + mirrored cookie for proxy.ts)
lib/auth/session-store.ts           External store read with useSyncExternalStore (syncs across tabs)
services/*.service.ts               Async mock APIs with artificial latency:
  auth · user · counsellor · counselling · ai-chat · analytics · settings · activity
lib/query/keys.ts                   Hierarchical React Query keys
lib/hooks/                          Shared query hooks (useCounsellors, useSessions, dialog behaviour)
lib/constants.ts                    Shared option lists, labels, time slots, page size
lib/pagination.ts                   Pagination meta + paginate() helper (CropHouse convention)
```

- The AI companion ("Willow") chooses varied, empathetic replies by theme with simulated typing delay, avoids repeating itself, and gives crisis guidance when it detects risk words.
- Counsellor replies on the member side are simulated. Counsellors can also reply for real from the counsellor portal, and both views share the same thread.
- Session requests use a date plus a fixed time slot in the member's local time zone. Session status can only move pending → active/declined and active → completed.
- Admin → Settings → **Reset demo data** restores the seed at any time.

## 7. Limitations

- **Authentication is simulated and insecure.** Passwords are stored in plain text in `localStorage`, and the session cookie is unsigned and editable. Production would need a real identity provider, hashed credentials, signed httpOnly tokens and server-side authorisation.
- Data is stored per browser. Nothing syncs between devices or users.
- The AI is a template engine, not a language model, and is not a therapist.
- Emergency contacts are **placeholders** and must be replaced with verified local services.
- Counsellor availability, voice and video sessions are illustrative only.
- The bereavement access policy is a product decision for demonstration, not a clinical safety system.

## 8. Image credits

Photography is from [Unsplash](https://unsplash.com) under the Unsplash License (free to use, no attribution required; credited here as a courtesy). Images are stored locally in `public/images/`.
