# QMaker — Quotation & Invoice Management System

A comprehensive web application for creating, managing, and tracking business quotations and invoices. Built with React, Vite, TanStack Router, and shadcn/ui.

![QMaker Dashboard](public/images/qmaker-preview.png)

## Features

- **Dashboard** — Real-time KPIs, revenue charts, status distribution, recent activity, top clients, and upcoming deadlines
- **Client Management** — Full CRM with search, filters, and detailed client profiles
- **Quotation Management** — Create, edit, view, duplicate, and convert quotations with multi-step form and live preview
- **Invoice Management** — Full invoice CRUD with payment tracking, status lifecycle, and amount due calculations
- **Recurring Invoices** — Automated invoice schedules (weekly, monthly, quarterly, yearly)
- **Credit Notes** — Issue and track credit notes linked to invoices
- **Audit Logs** — Complete activity tracking across all modules
- **Templates** — Built-in document templates for quotations and invoices
- **Settings** — Profile, general (document prefixes, defaults), account, appearance, and notifications
- **PDF Export** — Professional PDF generation for quotations, invoices, and payment receipts
- **Public Sharing** — Shareable links for clients to view quotations and invoices without authentication
- **Dark/Light Mode** — Full theme support with system detection
- **RTL Support** — Right-to-left language support
- **Responsive** — Works on mobile, tablet, and desktop

## Tech Stack

| Category            | Technology                                          |
| ------------------- | --------------------------------------------------- |
| **Framework**       | React 19 + TypeScript                               |
| **Build Tool**      | Vite 8                                              |
| **Routing**         | TanStack Router (file-based)                        |
| **Data Fetching**   | TanStack React Query v5                             |
| **Tables**          | TanStack React Table v8                             |
| **UI**              | shadcn/ui (Radix UI + Tailwind CSS 4)               |
| **Styling**         | Tailwind CSS 4 (CSS-first config)                   |
| **Forms**           | React Hook Form + Zod validation                    |
| **State**           | Zustand (auth), React Context (theme, font, layout) |
| **Charts**          | Recharts                                            |
| **PDF**             | jsPDF + jspdf-autotable                             |
| **Backend**         | Supabase (PostgreSQL, Auth, Realtime)               |
| **Package Manager** | Bun                                                 |
| **Deployment**      | Vercel                                              |

## Getting Started

### Prerequisites

- [Bun](https://bun.sh/) 1.1+ or Node.js 20+
- A [Supabase](https://supabase.com) project (for backend)

### Installation

1. Clone the repository:

   ```bash
   git clone <repository-url>
   cd client-v2
   ```

2. Install dependencies:

   ```bash
   bun install
   ```

3. Set up environment variables:

   ```bash
   cp .env.example .env
   ```

   Edit `.env` and add your Supabase credentials:

   ```
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```

4. Start the development server:

   ```bash
   bun run dev
   ```

5. Open [http://localhost:5173](http://localhost:5173) in your browser.

### Available Scripts

| Command                | Description                         |
| ---------------------- | ----------------------------------- |
| `bun run dev`          | Start development server            |
| `bun run build`        | Type-check and build for production |
| `bun run preview`      | Preview production build            |
| `bun run lint`         | Run ESLint                          |
| `bun run format`       | Format code with Prettier           |
| `bun run format:check` | Check formatting (dry run)          |
| `bun run knip`         | Detect unused files and exports     |

### Environment Variables for Production

Ensure these are set in your Vercel project settings:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
