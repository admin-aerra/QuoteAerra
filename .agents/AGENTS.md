# QMaker Client v2 — Agent Instructions

## Project Overview

**QMaker** is a Quotation & Invoice Management System — a full-featured business web application for creating, managing, and tracking professional quotations, invoices, recurring invoices, credit notes, and payments. It includes a real-time dashboard with KPIs, client management (CRM), audit logging, document templates, PDF generation, and public shareable links.

- **Version:** `0.1.0-sprint-1`
- **Repository:** `client-v2`
- **Deployment:** Vercel
- **Package Manager:** Bun

---

## Tech Stack

| Category | Technology |
|---|---|
| **Language** | TypeScript (strict mode) |
| **Runtime** | React 19 |
| **Build Tool** | Vite + SWC (`@vitejs/plugin-react-swc`) |
| **Routing** | TanStack Router v1 (file-based, auto code splitting) |
| **Server State** | TanStack React Query v5 |
| **Data Tables** | TanStack React Table v8 |
| **UI Components** | shadcn/ui (New York style) — Radix UI primitives |
| **Styling** | Tailwind CSS 4 (CSS-first config via `@tailwindcss/vite`) |
| **Forms** | React Hook Form v7 + `@hookform/resolvers` |
| **Validation** | Zod v4 |
| **Charts** | Recharts v3 |
| **PDF Generation** | jsPDF + jspdf-autotable |
| **State Management** | Zustand v5 (auth), React Context (theme, font, direction, layout, search) |
| **Backend** | Supabase (PostgreSQL, Auth, Realtime, RLS) |
| **Icons** | Lucide React |
| **Date Handling** | date-fns v4 |
| **Notifications** | Sonner (toast) |
| **Linting** | ESLint 10 + typescript-eslint + TanStack Query plugin |
| **Formatting** | Prettier 3 (import-sort + Tailwind plugins) |
| **Dead Code Detection** | Knip |

---

## Development Commands

```bash
bun run dev          # Start Vite dev server (port 5173)
bun run build        # Type-check (tsc -b) then build for production
bun run preview      # Preview production build locally
bun run lint         # Run ESLint
bun run format       # Format code with Prettier (write)
bun run format:check # Check formatting (dry run)
bun run knip         # Detect unused files, exports, and dependencies
```

---

## Project Structure

```
src/
├── assets/                         # Static assets imported in code
├── components/
│   ├── data-table/                 # Reusable data table components
│   ├── landing/                    # Landing page components
│   ├── layout/                     # App shell (sidebar, header, nav)
│   └── ui/                         # shadcn/ui components (auto-generated, lint-exempt)
├── config/                         # fonts.ts
├── context/                        # React context providers (theme, font, direction, search, layout)
├── features/                       # Feature modules (feature-sliced design)
│   └── <feature>/
│       ├── components/             # Feature-specific React components
│       ├── data/                   # Table column definitions
│       ├── hooks/                  # React Query hooks + mutations
│       ├── lib/                    # Feature-specific utilities
│       └── index.tsx               # Barrel export (main page component)
├── hooks/                          # Shared custom hooks
│   ├── use-dialog-state.tsx
│   ├── use-mobile.tsx              # useIsMobile() — 768px breakpoint
│   ├── use-share-token.ts          # Share token generation/deletion
│   └── use-table-url-state.ts      # URL-synced table state (pagination, filtering, sorting)
├── lib/                            # Shared utilities
│   ├── pdf/                        # PDF generation utilities
│   ├── supabase/                   # Supabase client + database types
│   ├── audit-logger.ts             # logAudit() — inserts into audit_logs table
│   ├── cookies.ts
│   ├── currency.ts
│   ├── document-number.ts          # Sequential doc number (e.g., QT-2026-0001)
│   ├── formatters.ts               # Date, currency, phone, doc number formatting
│   ├── handle-server-error.ts
│   ├── pdf-download.ts
│   ├── types.ts                    # All shared TypeScript interfaces
│   ├── utils.ts                    # cn(), getPageNumbers(), sleep()
│   └── validations.ts              # All shared Zod schemas
├── routes/                         # TanStack Router file-based routes
│   ├── _authenticated/             # Authenticated routes (session check in beforeLoad)
│   ├── (auth)/                     # Public auth pages (parentheses = no URL segment)
│   ├── (errors)/                   # Error pages (401, 500, etc.)
│   ├── public/                     # Public shared views (/q/:token, /i/:token)
│   └── __root.tsx                  # Root route — QueryClient context, Toaster, devtools
├── stores/                         # Zustand stores
│   └── auth-store.ts               # useAuthStore + initAuthListener()
├── styles/                         # Global CSS (Tailwind, shadcn theme)
├── main.tsx                        # App entry point — initAuthListener(), Supabase setup
├── routeTree.gen.ts                # Auto-generated route tree (do not edit manually)
└── vite-env.d.ts
```

### Features (src/features/)

`audit-logs`, `auth`, `clients`, `credit-notes`, `dashboard`, `errors`, `invoices`, `quotations`, `recurring-invoices`, `settings`, `templates`

---

## Architecture & Patterns

### Routing

- **File-based routing** with TanStack Router. Route files map directly to URL paths.
- **Pathless segments:** `(auth)` and `(errors)` use parentheses — they group routes without adding URL segments.
- **Layout routes:** `_authenticated/` wraps all protected routes with a session check in `beforeLoad`.
- **Dynamic routes:** `$id/` subdirectories handle detail/edit/preview actions.
- **Public routes:** `/public/quotations` and `/public/invoices` for unauthenticated access via share tokens.

### Supabase Integration

- **Client:** `src/lib/supabase/client.ts` — creates Supabase client from env vars.
- **Auth:** Zustand store (`auth-store.ts`) subscribes to `supabase.auth.onAuthStateChange` via `initAuthListener()`, called once at app init in `main.tsx`.
- **Database types:** `database.types.ts` uses `Json` fallback. Generate full types with: `npx supabase gen types typescript --project-id YOUR_PROJECT_ID`.
- **RLS:** Row Level Security enforced on all tables. Use `withAuth()` helper for user-scoped queries.
- **Migrations:** 16 SQL files in `supabase/migrations/` covering: clients, quotations, quotation_items, invoices, invoice_items, payments, recurring_invoices, credit_notes, templates, settings, audit_logs, share_tokens, indexes.

### State Management

| Layer | Tool | Purpose |
|---|---|---|
| Auth | Zustand (`useAuthStore`) | User session, loading state, signOut |
| Server State | TanStack React Query | Data fetching, mutations, caching, invalidation |
| UI State | React Context | Theme, font, text direction, layout variant/collapsible, search |

### Data Access Pattern

1. Each feature defines its own **TypeScript interfaces** (or uses shared ones from `lib/types.ts`).
2. **React Query hooks** in `features/<feature>/hooks/` handle data fetching and mutations.
3. Mutations automatically call `logAudit()` after success and invalidate relevant query caches.
4. **Table state** (pagination, filtering, sorting) synced to URL search params via `useTableUrlState` — makes list views bookmarkable.

### Audit Logging

All create/update/delete mutations call `logAudit()` which inserts a record into the `audit_logs` table with action type, entity type, entity ID, user info, and timestamp.

### Share Tokens

UUID-based tokens stored in `share_tokens` table with expiration. Enables public access to documents via `/q/:token` (quotations) and `/i/:token` (invoices).

### Document Numbering

Sequential numbers with configurable prefix and year (e.g., `QT-2026-0001`). Generated dynamically via `useNextQuotationNumber` / `useNextInvoiceNumber` hooks that query Supabase count + settings.

### Theme & Internationalization

- **Dark/light mode:** Full theme support with system detection via `ThemeProvider`.
- **RTL support:** Text direction controlled via `DirectionProvider`.
- **Font selection:** Configurable font families via `FontProvider`.

### Error Handling

- Root route (`__root.tsx`) has `errorComponent` and `notFoundComponent` for graceful error handling.
- `QueryClient` configured with global error handler: on `AuthSessionMissingError` or HTTP 401, it resets auth state, shows a toast, and redirects to sign-in.
- Sentry error tracking stub is present in `main.tsx` but commented out.

---

## Coding Conventions

### Import Ordering

Prettier is configured with `@trivago/prettier-plugin-sort-imports` with a strict 17-tier import order: stdlib → third-party → `@/` aliases → relative imports.

### ESLint Rules

- **No `console.log`:** `no-console: "error"`
- **Type-only imports:** Enforced via `@typescript-eslint/consistent-type-imports` with inline style
- **No duplicate imports:** `no-duplicate-imports: "error"`
- **UI components excluded:** `src/components/ui` is in ESLint ignore list (shadcn-generated code)

### Path Alias

`@/*` maps to `./src/*` (configured in tsconfig and Vite resolve).

### Component Patterns

- **Feature barrel exports:** Each feature has an `index.tsx` that exports the main page component.
- **Two-column form layouts:** Quotation and invoice forms use a main form column + sticky summary sidebar.
- **shadcn/ui:** All UI components come from shadcn/ui (Radix + Tailwind). Do not manually edit files in `src/components/ui/` — use `npx shadcn@latest add` or `npx shadcn@latest update`.

### Naming

- Components: PascalCase (`ClientTable`, `QuotationForm`)
- Hooks: camelCase with `use` prefix (`useClients`, `useCreateInvoice`)
- Utility functions: camelCase (`formatCurrency`, `formatDate`)
- Files: kebab-case (`client-table.tsx`, `use-mobile.tsx`)

---

## Key Files Reference

| File | Purpose |
|------|---------|
| `src/main.tsx` | App entry — initAuthListener(), QueryClient setup, Router init |
| `src/routes/__root.tsx` | Root route — QueryClient context provider, Toaster, NavigationProgress |
| `src/routes/_authenticated/route.tsx` | Auth guard — checks Supabase session in beforeLoad |
| `src/components/layout/authenticated-layout.tsx` | Main app shell — SidebarProvider, Sidebar, SidebarInset |
| `src/components/layout/app-sidebar.tsx` | Sidebar container — TeamSwitcher, NavGroups, NavUser |
| `src/components/layout/data/sidebar-data.ts` | Static sidebar data — nav groups, user, teams |
| `src/components/layout/nav-user.tsx` | Sidebar footer — user profile card + dropdown |
| `src/stores/auth-store.ts` | Zustand auth store — user, isLoading, signOut, reset |
| `src/lib/supabase/client.ts` | Supabase client + auth helper functions |
| `src/lib/types.ts` | All shared TypeScript interfaces |
| `src/lib/validations.ts` | All shared Zod schemas |
| `src/lib/formatters.ts` | Date, currency, phone, document number formatting |
| `src/lib/audit-logger.ts` | logAudit() utility |
| `src/lib/document-number.ts` | Document number generation hooks |
| `src/hooks/use-table-url-state.ts` | URL-synced table state management |
| `src/hooks/use-mobile.tsx` | useIsMobile() hook — 768px breakpoint |
| `vite.config.ts` | Vite config — TanStack Router plugin, Tailwind, SWC |
| `components.json` | shadcn/ui configuration |
| `knip.config.ts` | Dead code detection configuration |

---

## Database Tables

16 tables managed via Supabase migrations:

`clients`, `quotations`, `quotation_items`, `invoices`, `invoice_items`, `payments`, `recurring_invoices`, `credit_notes`, `templates`, `settings`, `audit_logs`, `share_tokens`

---

## Important Notes

- **Clerk was removed** in Sprint 1; only Supabase auth is used. `.env.example` still has Clerk vars commented out — do not use them.
- **No `console.log`** in production code — ESLint will error.
- **Do not edit `src/components/ui/`** manually — these are shadcn-generated files.
- **Do not edit `routeTree.gen.ts`** manually — it is auto-generated by TanStack Router plugin.
- **Database types need regeneration** when schema changes — run `npx supabase gen types typescript --project-id YOUR_PROJECT_ID`.
- **Sentry is stubbed out** — commented out in `main.tsx`.
- **Always run `bun run knip`** before committing to catch dead code.
- **Always run `bun run lint`** and **`bun run format`** before committing.
