# QMaker Client v2 — Project Context

## Project Overview

QMaker is a **Quotation & Invoice Management System** — a web application for creating, managing, and tracking business quotations and invoices. This directory (`client-v2`) contains the **frontend client**, built as a dashboard-style SPA.

The UI is based on [shadcn-admin](https://github.com/satnaing/shadcn-admin), a ShadcnUI + Vite admin dashboard template, and is being adapted into the QMaker product. The architecture document (`ARCHITECTURE.md`) describes the full target system design including modules for auth, dashboard, quotations, and invoices.

### Tech Stack

| Category        | Technology                              |
|-----------------|-----------------------------------------|
| **Framework**   | React 19 + TypeScript                   |
| **Build Tool**  | Vite 8                                  |
| **Routing**     | TanStack Router (file-based routing)    |
| **Data Fetching** | TanStack React Query v5               |
| **UI**          | shadcn/ui (Radix UI + Tailwind CSS 4)  |
| **Styling**     | Tailwind CSS 4 (via `@tailwindcss/vite`) |
| **State Mgmt**  | Zustand (auth store)                    |
| **Forms**       | React Hook Form + Zod validation        |
| **Icons**       | Lucide Icons, Radix Icons, Tabler Icons |
| **Auth**        | Clerk (partial, via `@clerk/clerk-react`)|
| **Tables**      | TanStack Table v8                       |
| **Charts**      | Recharts                                |
| **Notifications** | Sonner                                |
| **Linting**     | ESLint 10                               |
| **Formatting**  | Prettier 3                              |

## Project Structure

```
client-v2/
├── src/
│   ├── components/       # Shared UI components
│   │   ├── ui/           # shadcn/ui primitives (customized for RTL)
│   │   ├── layout/       # Sidebar, header, nav layout components
│   │   ├── data-table/   # TanStack Table wrappers
│   │   └── *.tsx         # Utility components (theme switch, search, etc.)
│   ├── config/           # Static config (fonts, etc.)
│   ├── context/          # React context providers (theme, font, direction, search, layout)
│   ├── features/         # Feature modules (auth, dashboard, apps, chats, tasks, users, settings, errors)
│   ├── hooks/            # Custom React hooks (use-mobile, use-dialog-state, use-table-url-state)
│   ├── lib/              # Utilities (utils.ts, cookies.ts, error handling)
│   ├── routes/           # TanStack Router file-based routes
│   │   ├── __root.tsx    # Root route
│   │   ├── (auth)/       # Public auth routes (sign-in, sign-up)
│   │   ├── (errors)/     # Error page routes (404, 500)
│   │   ├── _authenticated/  # Protected routes (dashboard, settings, etc.)
│   │   └── clerk/        # Clerk auth callback routes
│   ├── stores/           # Zustand stores (auth-store.ts)
│   ├── styles/           # Global CSS / Tailwind imports
│   └── main.tsx          # App entry point (router, query client, providers)
├── public/               # Static assets
├── ARCHITECTURE.md       # Target system design doc for QMaker
├── components.json       # shadcn/ui configuration
├── vite.config.ts        # Vite config (React + Tailwind + TanStack Router plugins)
└── package.json
```

## Key Commands

```bash
# Development
pnpm run dev              # Start Vite dev server

# Production
pnpm run build            # Type-check + build for production
pnpm run preview          # Preview production build

# Quality
pnpm run lint             # Run ESLint
pnpm run format           # Format code with Prettier
pnpm run format:check     # Check formatting (read-only)
pnpm run knip             # Detect unused files/exports
```

## Architecture Notes

### Routing

Uses **TanStack Router** with file-based routing. Routes are organized under:

- `(auth)/` — Route group for public authentication pages
- `(errors)/` — Route group for error pages
- `_authenticated/` — Protected routes requiring authentication
- `clerk/` — Clerk-specific auth callback routes

Route generation is automatic via the `@tanstack/router-plugin` Vite plugin.

### State Management

- **Zustand** for local/auth state (`src/stores/auth-store.ts`)
- **TanStack React Query** for server state and data fetching
- **React Context** for theme, font, layout direction (RTL/LTR), and search

### Data Fetching

React Query is configured in `main.tsx` with:

- Automatic retry logic (0 retries in dev, 3 in prod)
- 401/403 errors trigger session-expired handling and redirect to sign-in
- 10-second stale time
- Window refocus enabled in production

### shadcn/ui Customization

Several shadcn/ui components have been **modified for RTL (Right-to-Left) support**. Check `src/components/ui/` for customized versions of:

- **Modified**: scroll-area, sonner, separator
- **RTL Updated**: alert-dialog, calendar, command, dialog, dropdown-menu, select, table, sheet, sidebar, switch

### Authentication

Partial Clerk integration is present. The `.env.example` shows `VITE_CLERK_PUBLISHABLE_KEY` as the required environment variable. There is also a custom auth store (`src/stores/auth-store.ts`) that manages user state and access tokens via cookies.

### Deployment

Configured for **Netlify** (see `netlify.toml`). The build output is a static SPA.

## Development Conventions

- **TypeScript strict mode** is enabled
- **Absolute imports** using `@/` alias (maps to `src/`)
- **ESLint** with React Hooks and React Refresh plugins
- **Prettier** with import sorting (`@trivago/prettier-plugin-sort-imports`) and Tailwind plugin
- **Feature-based organization**: Each feature module lives in `src/features/<name>/`
- **No direct file manipulation** — use the established patterns for state, routing, and data fetching

## Future Direction (from ARCHITECTURE.md)

The target QMaker system will include:

1. **Quotation Module** — Multi-step quotation creation, templates, PDF export, status tracking, client management
2. **Invoice Module** — Invoice creation, payment tracking, recurring invoices, online payments, credit notes
3. **Dashboard Analytics** — KPI cards, revenue charts, status distribution, recent activity
4. **Supabase Backend** — PostgreSQL with RLS, Supabase Auth, Storage, Real-time subscriptions
5. **Monorepo Structure** — Eventually migrate to Next.js 16 with Turborepo monorepo

The current codebase is the foundation (dashboard UI, auth scaffolding, feature modules) being extended into the full QMaker application.
