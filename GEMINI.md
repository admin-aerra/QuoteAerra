# Project Overview: Aerra (client-v2)

Aerra is a comprehensive Quotation & Invoice Management System designed for small-to-medium businesses. It facilitates the creation, management, and tracking of quotations, invoices, recurring invoices, and credit notes.

## Core Technologies
- **Frontend Framework:** React 19 (TypeScript)
- **Build Tool:** Vite 8
- **Routing:** TanStack Router (File-based routing)
- **Data Fetching:** TanStack React Query v5
- **State Management:** Zustand (Auth), React Context (Theme, Fonts, Layout)
- **UI Library:** shadcn/ui (Radix UI + Tailwind CSS 4)
- **Forms & Validation:** React Hook Form + Zod
- **Backend:** Supabase (Auth, Database, RLS)
- **PDF Generation:** jsPDF + jspdf-autotable
- **Package Manager:** Bun

## Architecture & Structure
The project follows a feature-based architecture:
- `src/features/`: Contains modular feature logic (e.g., `auth`, `quotations`, `invoices`, `clients`).
  - Each feature folder typically includes `components`, `hooks`, `lib`, and `data`.
- `src/components/`: Shared UI components, including `ui/` (shadcn components) and `layout/`.
- `src/routes/`: File-based routing structure using TanStack Router.
- `src/stores/`: Global state stores (Zustand).
- `src/lib/`: Global utilities, Supabase client, and shared validation schemas.
- `supabase/migrations/`: Database schema and RLS policies.

## Building and Running
The project uses **Bun** as the primary package manager.

| Action | Command |
| :--- | :--- |
| **Install Dependencies** | `bun install` |
| **Development Server** | `bun run dev` |
| **Production Build** | `bun run build` |
| **Linting** | `bun run lint` |
| **Formatting** | `bun run format` |
| **Unused Code Detection** | `bun run knip` |

## Development Conventions
1. **Routing:** Uses TanStack Router's file-based system. New routes should be added to `src/routes/`.
2. **Data Fetching:** Prefer custom hooks using TanStack Query located within their respective feature folders.
3. **Validation:** All forms and data inputs should be validated using Zod schemas defined in `src/lib/validations.ts` or feature-specific validation files.
4. **Auth Store:** Access authenticated user state via `useAuthStore` from `@/stores/auth-store`.
5. **UI Components:** Use and extend shadcn/ui components in `src/components/ui/`.
6. **Alias:** Use the `@/` alias to refer to the `src/` directory.
7. **Supabase:** The client is initialized in `src/lib/supabase/client.ts`. Feature-specific data access should utilize this client.
8. **PDF Logic:** Document generation logic is centralized in `src/lib/pdf/`.

## Key Files
- `src/main.tsx`: App entry point, initializes auth listener and providers.
- `src/routeTree.gen.ts`: Automatically generated route tree for TanStack Router.
- `src/lib/supabase/client.ts`: Supabase client configuration.
- `src/stores/auth-store.ts`: Global authentication state.
- `src/styles/theme.css`: Global theme and Tailwind 4 configuration.

## AI Behavioral Guidelines

These guidelines are designed to reduce common AI coding mistakes and ensure high-quality, maintainable code.

### 1. Think Before Coding
**Don't assume. Don't hide confusion. Surface tradeoffs.**
- Before implementing, state assumptions explicitly. If uncertain, ask for clarification.
- Present multiple interpretations if they exist - don't pick silently.
- Push back if a simpler approach exists or if the request is overcomplicated.
- Stop and ask if something is unclear.

### 2. Simplicity First
**Minimum code that solves the problem. Nothing speculative.**
- No features beyond what was explicitly requested.
- Avoid abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't asked for.
- If a senior engineer would say it's overcomplicated, simplify it.

### 3. Surgical Changes
**Touch only what you must. Clean up only your own mess.**
- Match existing style and patterns exactly.
- Don't "improve" adjacent code, comments, or formatting unless directly related to the task.
- Remove imports/variables/functions that *your* changes made unused.
- Do not remove pre-existing dead code unless explicitly asked.

### 4. Goal-Driven Execution
**Define success criteria. Loop until verified.**
- Transform tasks into verifiable goals (e.g., "Write tests for invalid inputs, then make them pass").
- For multi-step tasks, follow a clear Plan -> Act -> Validate loop.
- Every change must be verified through testing or project-specific standards.

## graphify

This project has a graphify knowledge graph at graphify-out/.

Rules:
- Before answering architecture or codebase questions, read graphify-out/GRAPH_REPORT.md for god nodes and community structure
- If graphify-out/wiki/index.md exists, navigate it instead of reading raw files
- For cross-module "how does X relate to Y" questions, prefer `graphify query "<question>"`, `graphify path "<A>" "<B>"`, or `graphify explain "<concept>"` over grep — these traverse the graph's EXTRACTED + INFERRED edges instead of scanning files
- After modifying code files in this session, run `graphify update .` to keep the graph current (AST-only, no API cost)
