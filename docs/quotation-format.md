# Quotation Format — Complete Reference

> This document defines the complete structure, fields, validation rules, and formatting guidelines
> for Aerra quotations. Use this as the authoritative reference when building, generating, or
> formatting quotation content.

---

## Table of Contents

1. [Overview](#1-overview)
2. [Document Root](#2-document-root)
3. [Theme Configuration](#3-theme-configuration)
4. [Section Types](#4-section-types)
5. [Line Items & Pricing](#5-line-items--pricing)
6. [Quotation Metadata](#6-quotation-metadata)
7. [Validation Rules](#7-validation-rules)
8. [DB Schema Mapping](#8-db-schema-mapping)
9. [AI Formatting Guidelines](#9-ai-formatting-guidelines)

---

## 1. Overview

A quotation is a proposal document sent to a client, containing pricing, scope, timeline, and
terms for a project. The Aerra quotation system has two layers:

- **Quotation Record** — the core data (client, dates, line items, totals, status)
- **Proposal Document** — a rich, section-based builder format (cover, about, scope, timeline, pricing, team, terms, contact) stored as JSONB in the `sections` column

### Document Anatomy

```
ProposalDocument
├── Metadata (id, title, client, currency, tax_rate, createdAt, updatedAt)
├── Theme (primaryColor, secondaryColor, headingFont, bodyFont, spacing, preset)
└── Sections[] (ordered, toggleable visibility)
    ├── Cover Page      — project title, subtitle, client name
    ├── About Us        — company description (rich text)
    ├── Scope of Work   — categories, tasks, deliverables, exclusions, assumptions
    ├── Timeline        — phases, milestones, client obligations, Gantt
    ├── Pricing         — line items, discounts, tax, billing types
    ├── Team            — team member profiles
    ├── Terms           — terms & conditions (rich text)
    └── Contact         — contact information
```

### Default Sections on New Quotation

1. Cover Page
2. About Us
3. Pricing

Additional sections can be added, removed, reordered, or hidden by the user.

---

## 2. Document Root

The top-level `ProposalDocument` interface:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | `string` (UUID) | Yes | Unique document identifier |
| `quotationId` | `string` | No | Linked quotation record ID |
| `title` | `string` | Yes | Document title (displayed in UI) |
| `clientId` | `string` | Yes | Client UUID |
| `clientName` | `string` | Yes | Client display name |
| `currency` | `string` | Yes | ISO 4217 currency code (e.g. `USD`, `EUR`, `INR`) |
| `countryCode` | `string` | Yes | ISO 3166-1 alpha-2 country code (e.g. `US`, `IN`) |
| `tax_rate` | `number` | Yes | Global tax rate (0–100 percentage) |
| `theme` | `ThemeConfig` | Yes | Visual styling configuration |
| `sections` | `ProposalSection[]` | Yes | Ordered array of content sections |
| `createdAt` | `string` (ISO date) | Yes | Creation timestamp |
| `updatedAt` | `string` (ISO date) | Yes | Last update timestamp |

---

## 3. Theme Configuration

The `theme` object controls the visual appearance of the proposal document.

### Theme Fields

| Property | Type | Allowed Values | Default |
|----------|------|----------------|---------|
| `primaryColor` | `string` (hex) | Any valid hex color | `#000000` |
| `secondaryColor` | `string` (hex) | Any valid hex color | `#ffffff` |
| `headingFont` | `string` | `inter`, `manrope`, `system` | `inter` |
| `bodyFont` | `string` | `inter`, `manrope`, `system` | `inter` |
| `spacing` | `string` | `compact`, `standard`, `spacious` | `standard` |
| `preset` | `string` | `corporate`, `minimal`, `creative` | `corporate` |

### Built-in Presets

| Preset | Primary Color | Secondary Color | Heading Font | Body Font |
|--------|---------------|-----------------|--------------|-----------|
| **Corporate** | `#000000` | `#ffffff` | inter | inter |
| **Minimalist** | `#000000` | `#ffffff` | system | system |
| **Creative** | `#8b5cf6` | `#db2777` | manrope | manrope |

### Spacing Values

| Spacing | CSS Variable `--p-spacing` | Description |
|---------|---------------------------|-------------|
| `compact` | `12` | Tighter padding, less whitespace |
| `standard` | `16` | Balanced spacing (default) |
| `spacious` | `24` | More whitespace, airier layout |

### CSS Custom Properties Applied

These are set on the document container for use in section styling:

```css
--p-primary: {primaryColor};
--p-primary-rgb: {hexToRgb(primaryColor)};  /* e.g. "59, 130, 246" */
--p-secondary: {secondaryColor};
--p-heading-font: {headingFont};
--p-body-font: {bodyFont};
--p-spacing: {spacingValue};
```

---

## 4. Section Types

Each section is wrapped in a `ProposalSection` envelope:

```typescript
{
  id: string        // UUID
  type: string      // one of the 8 section types
  label: string     // display label (user-editable)
  data: object      // section-specific data
  isVisible: boolean // toggle visibility
  order: number     // sort order
}
```

### 4.1 Cover Page (`type: "cover"`)

The first page of the proposal. Renders without padding.

| Field | Type | Max Length | Default | Description |
|-------|------|------------|---------|-------------|
| `projectTitle` | `string` | — | `''` | Main project title |
| `subtitle` | `string` | — | `''` | Subtitle or tagline |
| `clientId` | `string?` | — | `''` | Client UUID (optional) |
| `clientName` | `string` | — | `''` | Client name displayed on cover |

### 4.2 About Us (`type: "about"`)

Company introduction section. Uses rich text editor (Tiptap).

| Field | Type | Max Length | Default | Description |
|-------|------|------------|---------|-------------|
| `content` | `string` (HTML) | — | `''` | Rich text content about the company |

### 4.3 Scope of Work (`type: "scope"`)

Detailed breakdown of project deliverables and boundaries.

| Field | Type | Max Length | Default | Description |
|-------|------|------------|---------|-------------|
| `summary` | `string` (HTML) | 900 chars | `''` | Executive summary (rich text) |
| `categories` | `Category[]` | — | 1 category | Work categories with tasks |
| `deliverables` | `Deliverable[]` | — | `[]` | Project deliverables |
| `exclusions` | `string[]` | 200 chars each | `[]` | What's out of scope |
| `assumptions` | `string[]` | 200 chars each | `[]` | Project assumptions |
| `acceptanceCriteria` | `string` (HTML) | 500 chars | `''` | Acceptance criteria (rich text) |

#### Category

| Field | Type | Max Length | Default |
|-------|------|------------|---------|
| `id` | `string` (UUID) | — | auto-generated |
| `title` | `string` | 50 chars | `'General Services'` |
| `items` | `Task[]` | — | 1 empty task |

#### Task

| Field | Type | Max Length | Default |
|-------|------|------------|---------|
| `id` | `string` (UUID) | — | auto-generated |
| `task` | `string` | 100 chars | `''` |
| `description` | `string?` | 200 chars | `''` |
| `isCrucial` | `boolean` | — | `false` |

#### Deliverable

| Field | Type | Max Length | Default |
|-------|------|------------|---------|
| `id` | `string` (UUID) | — | auto-generated |
| `item` | `string` | 100 chars | `''` |
| `format` | `string` | 100 chars | `''` (e.g. "PDF", "Source Code") |

### 4.4 Timeline (`type: "timeline"`)

Project schedule with phases, milestones, and client obligations.

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `config` | `TimelineConfig` | — | Display configuration |
| `phases` | `Phase[]` | 1 phase | Project phases |
| `clientObligations` | `Obligation[]` | `[]` | Client responsibilities |
| `assumptions` | `string[]` | 2 defaults | Timeline assumptions |

#### TimelineConfig

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `mode` | `'relative' \| 'absolute'` | `'relative'` | Date display mode |
| `showGanttSummary` | `boolean` | `true` | Show Gantt chart summary |

#### Phase

| Field | Type | Max Length | Default |
|-------|------|------------|---------|
| `id` | `string` (UUID) | — | auto-generated |
| `title` | `string` | 50 chars | `'Discovery & Planning'` |
| `startDate` | `string` (ISO date) | — | `''` |
| `endDate` | `string` (ISO date) | — | `''` |
| `description` | `string?` | — | `'Initial requirements gathering and project kickoff.'` |
| `milestones` | `Milestone[]` | 1 milestone | Phase milestones |

#### Milestone

| Field | Type | Max Length | Default |
|-------|------|------------|---------|
| `id` | `string` (UUID) | — | auto-generated |
| `title` | `string` | 100 chars | `'Project Kickoff'` |
| `startDate` | `string` (ISO date) | — | `''` |
| `endDate` | `string` (ISO date) | — | `''` |
| `description` | `string` | 200 chars | `'Initial meeting with stakeholders.'` |
| `deliverables` | `string[]` | — | `['Project Roadmap', 'Communication Plan']` |

#### Client Obligation

| Field | Type | Max Length | Default |
|-------|------|------------|---------|
| `id` | `string` (UUID) | — | auto-generated |
| `task` | `string` | 100 chars | `''` |
| `deadline` | `string` | 50 chars | `''` (e.g. "Day 3 of Phase 1") |
| `impactOfDelay` | `string` | 100 chars | `''` |

### 4.5 Pricing (`type: "pricing"`)

Line items, discounts, totals, and the BILLING payment schedule.

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `items` | `PricingItem[]` | `[]` | Pricing line items |
| `discountType` | `'percentage' \| 'fixed'` | `'percentage'` | Discount calculation method |
| `discountValue` | `number` | `0` | Discount amount |
| `billing` | `BillingConfig` | see below | BILLING block (payment schedule) |

See [Section 5](#5-line-items--pricing) for full line item detail.

#### BillingConfig

The `billing` object renders the **BILLING** block inside the pricing section
(payment schedule table shown in the proposal).

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `enabled` | `boolean` | `true` | Show/hide the BILLING block |
| `type` | `BillingType` | `'one-time'` | Engagement billing type (label shown as "Billing Type: …") |
| `milestones` | `BillingMilestone[]` | 3-row sample schedule | Payment schedule rows |
| `note` | `string` (max 500) | `"Development work begins after receipt of the initial payment."` | Payment terms note below the table |

**BillingType values & display labels:**

| Value | Display Label |
|-------|---------------|
| `one-time` | One-Time Project |
| `milestone` | Milestone-Based |
| `monthly` | Monthly Retainer |
| `quarterly` | Quarterly Retainer |
| `annual` | Annual Retainer |

**BillingMilestone:**

| Field | Type | Constraints | Default | Description |
|-------|------|-------------|---------|-------------|
| `id` | `string` (UUID) | required | auto-generated | Row identifier |
| `label` | `string` | max 100 chars | — | Milestone name (e.g. "Project Confirmation") |
| `percentage` | `number` | 0–100 | — | Share of the project total (rows should sum to 100) |
| `amountOverride` | `number \| null` | ≥ 0, nullable | `null` | `null` = auto (`percentage × grandTotal`); a number pins the amount manually |

**Amount calculation:** `amount = amountOverride ?? round(percentage / 100 × grandTotal, 2)`,
where `grandTotal` is the pricing total **including tax** (after discount).
The Total row shows the summed percentage and amount.

**Default milestones for new quotations:**

| Milestone | Percentage |
|-----------|------------|
| Project Confirmation | 30% |
| Core Development Completion | 40% |
| Final Testing & Delivery | 30% |

**Legacy compatibility:** quotations saved before `billing` existed get
`normalizeBilling()` defaults injected on load (builder, converter, and
public/preview paths).

### 4.6 Team (`type: "team"`)

Team member profiles.

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `members` | `Member[]` | `[]` | Team member list |

#### Member

| Field | Type | Default |
|-------|------|---------|
| `name` | `string` | `''` |
| `role` | `string` | `''` |
| `bio` | `string` | `''` |

### 4.7 Terms & Conditions (`type: "terms"`)

Legal terms. Uses rich text editor (Tiptap).

| Field | Type | Max Length | Default | Description |
|-------|------|------------|---------|-------------|
| `content` | `string` (HTML) | — | `''` | Rich text terms content |

### 4.8 Contact (`type: "contact"`)

Contact information page.

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `name` | `string` | `''` | Contact person name |
| `email` | `string` | `''` | Contact email |
| `phone` | `string` | `''` | Contact phone |
| `address` | `string` | `''` | Physical address |

---

## 5. Line Items & Pricing

### Line Item Fields

Each line item in the pricing section (and in the quotation `line_items` array):

| Field | Type | Constraints | Default | Description |
|-------|------|-------------|---------|-------------|
| `id` | `string` (UUID) | required | auto-generated | Unique item identifier |
| `description` | `string` | min 1 char, max 200 chars | `''` | Item description |
| `quantity` | `number` | min 0 | `1` | Quantity (forced to 1 for proposals) |
| `unit_price` / `unitPrice` | `number` | min 0 | `0` | Price per unit |
| `tax_rate` / `taxRate` | `number` | 0–100 | `0` | Per-item tax rate (%) |
| `amount` | `number` | computed | `0` | quantity × unit_price |
| `is_optional` / `isOptional` | `boolean` | — | `false` | If true, excluded from totals |
| `category` | `string` | max 50 chars | `'General'` | Item category (freeform) |
| `billing_type` / `billingType` | `enum` | see below | `'one-time'` | Billing frequency |

### Billing Types

| Value | Label | Description |
|-------|-------|-------------|
| `one-time` | One-time | Single charge, billed once |
| `milestone` | Milestone | Charged at project milestones |
| `monthly` | Monthly | Recurring monthly charge |
| `quarterly` | Quarterly | Recurring quarterly charge |
| `annual` | Annual | Recurring annual charge |

### Categories

- Freeform string field (e.g. "Development", "Design", "Consulting", "General")
- Items are grouped by category in the pricing editor
- Default category: `"General"`

### Optional Items

- Items marked `isOptional: true` are **excluded** from the subtotal and grand total
- Optional items' total is tracked separately as `optionalTotal`
- Discount only applies to required items' subtotal
- In the editor, optional items appear with dashed border and reduced opacity

### Tax Rates

- Per-item tax rate: 0–100 (percentage)
- Global document tax rate: 0–100 (percentage)
- Preset tax rates: No Tax (0%), 5%, 10%, 15%, 20% (VAT), plus custom

### Calculation Logic

```
1. Separate required vs optional items
2. subtotal = sum(quantity × unitPrice) for REQUIRED items only
3. discountAmount = percentage or fixed amount (capped at subtotal)
4. taxableAmount = subtotal - discountAmount
5. taxAmount = taxableAmount × (documentTaxRate / 100)
6. Per-billing-type totals computed for required items:
   - oneTimeTotal, milestoneTotal, monthlyTotal, quarterlyTotal, annualTotal
7. optionalTotal = sum(quantity × unitPrice) for OPTIONAL items
8. grandTotal = taxableAmount + taxAmount
```

**Precision:**
- Line item amounts: 4 decimal places (`numeric(20,4)`)
- Totals (subtotal, tax, grand total): 2 decimal places

---

## 6. Quotation Metadata

### Number Format

Generated via `generateDocumentNumber(prefix, sequence, year, padding)`:

```
Format:  {PREFIX}-{YEAR}-{SEQUENCE}
Example: QT-2026-0001
```

| Component | Source | Default |
|-----------|--------|---------|
| Prefix | `settings.quotation_prefix` | `QT` |
| Year | Current year | `2026` |
| Sequence | Auto-incrementing | `0001` (4-digit zero-padded) |

### Status Flow

```
draft ──→ sent ──→ viewed ──→ accepted
                │         │
                │         └──→ rejected
                │
                └──→ expired (via database function)
                      
draft ──→ converted (when converted to invoice)
```

| Status | Description |
|--------|-------------|
| `draft` | Initial state, not yet sent |
| `sent` | Sent to client |
| `viewed` | Client opened the shared link |
| `accepted` | Client accepted the quotation |
| `rejected` | Client rejected the quotation |
| `expired` | Past valid_until date (auto-set by `expire_old_quotations()`) |
| `converted` | Converted to an invoice |

### Versioning

- `version` field increments by 1 on each save
- Initial version: `0` or `1`
- Formula: `(previousVersion ?? 0) + 1`

### Share Tokens

- `share_token` — unique token for public sharing
- Public URL format: `/public/quotation/{token}`
- `viewed_at` — timestamp set when the public link is visited
- `sent_at` — timestamp set when the quotation is sent

### Validity

- `valid_until` — date string (`yyyy-MM-dd`)
- Default: today + `settings.default_validity_days` (default 30 days)
- Quotation expires automatically after this date

---

## 7. Validation Rules

### Quotation Form Schema (Zod)

| Field | Type | Validation | Default |
|-------|------|------------|---------|
| `client_id` | `string` | `.min(1)` — required | `''` |
| `client_name` | `string` | `.min(1)` — required | `''` |
| `client_email` | `string` | `.email().optional().or(z.literal(''))` | `''` |
| `client_address` | `string` | `.optional()` | `''` |
| `issue_date` | `string` | `.min(1)` — required | today |
| `valid_until` | `string` | `.min(1)` — required | today + 30 |
| `discount_type` | `enum \| null` | `'percentage' \| 'fixed'` or `null` | `null` |
| `discount_value` | `number` | `.min(0)` | `0` |
| `tax_rate` | `number` | `.min(0).max(100)` | `0` |
| `notes` | `string` | `.optional()` | `''` |
| `terms_and_conditions` | `string` | `.optional()` | `''` |
| `line_items` | `QuotationItem[]` | `.min(1)` — at least 1 item | 1 empty item |
| `sections` | `ProposalSection[]` | `.default([])` | `[]` |
| `status` | `enum` | see Status Flow | `'draft'` |
| `currency` | `string` | `.min(3)` | `'USD'` |
| `country_code` | `string` | `.min(2)` | `'US'` |

### Line Item Schema (Zod)

| Field | Type | Validation |
|-------|------|------------|
| `id` | `string` | required |
| `description` | `string` | `.min(1, 'Description is required')` |
| `quantity` | `number` | `.min(0, 'Quantity must be positive')` |
| `unit_price` | `number` | `.min(0, 'Unit price must be positive')` |
| `tax_rate` | `number` | `.min(0).max(100).default(0)` |
| `amount` | `number` | `.default(0)` |
| `is_optional` | `boolean` | `.default(false)` |
| `category` | `string` | `.default('General')` |
| `billing_type` | `enum` | `.default('one-time')` |

### Character Limits Summary

| Field | Max Characters |
|-------|---------------|
| Scope summary | 900 |
| Category title | 50 |
| Task name | 100 |
| Task description | 200 |
| Deliverable item | 100 |
| Deliverable format | 100 |
| Exclusion | 200 |
| Assumption | 200 |
| Acceptance criteria | 500 |
| Phase title | 50 |
| Milestone title | 100 |
| Milestone description | 200 |
| Client obligation task | 100 |
| Client obligation deadline | 50 |
| Client obligation impact | 100 |
| Pricing item description | 200 |
| Pricing item category | 50 |
| Billing milestone label | 100 |
| Billing note | 500 |

---

## 8. DB Schema Mapping

### Builder ↔ Database Field Mapping

| Builder Field | DB Column | DB Type |
|---------------|-----------|---------|
| `section.id` | `sections.id` | `uuid` |
| `section.type` | `sections.type` | `text` |
| `section.label` | `sections.title` | `text` |
| `section.isVisible` | `sections.is_active` | `boolean` |
| `section.data` | `sections.content` | `jsonb` |

### DB Section Storage Format

Sections are stored in the `quotations.sections` JSONB column:

```json
[
  {
    "id": "uuid",
    "type": "cover|narrative|pricing|about|scope",
    "title": "Section Label",
    "is_active": true,
    "content": { /* section-specific data */ }
  }
]
```

### DB Section Types (may differ from builder types)

| Builder Type | DB Type | Notes |
|--------------|---------|-------|
| `cover` | `cover` | Same |
| `about` | `narrative` or `about` | Mapped by converter |
| `terms` | `narrative` | Mapped by converter |
| `scope` | `scope` | Same |
| `pricing` | `pricing` | Same |
| `timeline` | — | Stored in `sections` JSONB |
| `team` | — | Stored in `sections` JSONB |
| `contact` | — | Stored in `sections` JSONB |

### Quotation Table Columns (Supabase)

| Column | Type | Notes |
|--------|------|-------|
| `id` | `uuid` (PK) | Auto-generated |
| `user_id` | `uuid` (FK → auth.users) | Owner |
| `number` | `text` (UNIQUE) | e.g. `QT-2026-0001` |
| `client_id` | `uuid` (FK → clients) | Client reference |
| `client_name` | `text` | Denormalized |
| `client_email` | `text` | Denormalized |
| `client_address` | `text` | Denormalized |
| `issue_date` | `date` | Issue date |
| `valid_until` | `date` | Expiration date |
| `subtotal` | `numeric(20,4)` | Sum of required items |
| `discount_type` | `text` | `'percentage'` or `'fixed'` |
| `discount_value` | `numeric(20,4)` | Discount amount |
| `tax_rate` | `numeric(5,2)` | Global tax rate |
| `tax_amount` | `numeric(20,4)` | Computed tax |
| `total` | `numeric(20,4)` | Grand total |
| `currency` | `text` | ISO 4217 code |
| `country_code` | `text` | ISO 3166-1 alpha-2 |
| `status` | `text` | Quotation status |
| `line_items` | `jsonb` | Line items array |
| `sections` | `jsonb` | Proposal sections |
| `theme` | `jsonb` | Theme configuration |
| `notes` | `text` | Internal notes |
| `terms_and_conditions` | `text` | Terms text |
| `share_token` | `text` | Public share token |
| `template_id` | `uuid` (FK → templates) | Linked template |
| `version` | `integer` | Version counter |
| `sent_at` | `timestamptz` | When sent |
| `viewed_at` | `timestamptz` | When client viewed |
| `accepted_at` | `timestamptz` | When accepted |
| `rejected_at` | `timestamptz` | When rejected |
| `converted_invoice_id` | `uuid` (FK → invoices) | Converted invoice |
| `attachments` | `jsonb` | File attachments |
| `created_at` | `timestamptz` | Creation time |
| `updated_at` | `timestamptz` | Last update time |

### Data Migration Notes

The `proposal-converter.ts` handles bidirectional mapping:

- **Builder → DB:** `label` → `title`, `isVisible` → `is_active`, `data` → `content`
- **DB → Builder:** `title` → `label`, `is_active` → `isVisible`, `content` → `data`

**Snake_case ↔ camelCase migration** (handled by `migrateSectionData()`):

| DB Field (snake_case) | Builder Field (camelCase) |
|-----------------------|--------------------------|
| `billing_type` | `billingType` |
| `is_optional` | `isOptional` |
| `tax_rate` | `taxRate` | 
| `unit_price` | `unitPrice` |

**Timeline migration:** Old `milestones[]` flat format → New `phases[].milestones[]` nested format.

**Legacy fallback:** When no `sections` JSONB exists, the system converts `line_items` → pricing section and `notes` → about section.

---

## 9. AI Formatting Guidelines

### Document Structure Rules

1. **Always start with a Cover Page** — project title, subtitle, and client name are required
2. **Include at minimum:** Cover, About, Pricing sections
3. **Section order matters** — sections render in their `order` field sequence
4. **Hide unused sections** — set `isVisible: false` rather than removing them

### Content Writing Rules

#### Cover Page
- `projectTitle`: Keep under 10 words. Be specific (e.g. "E-Commerce Platform Redesign" not "Project Proposal")
- `subtitle`: One-line summary of the project scope or value proposition

#### About Us
- Write 2–4 paragraphs about the company
- Include: company name, core services, relevant experience, key differentiators
- Use rich text formatting: headings, bold for emphasis, bullet lists for services
- Tone: professional, confident, concise

#### Scope of Work
- `summary`: Write a 3–5 sentence executive summary of the engagement
- `categories`: Group related tasks under clear category titles
  - Each task should be a concise, actionable description
  - Mark critical path items with `isCrucial: true`
- `deliverables`: List all tangible outputs with their format
- `exclusions`: Clearly state what is NOT included to prevent scope creep
- `assumptions`: List dependencies and prerequisites
- `acceptanceCriteria`: Define measurable success criteria

#### Timeline
- Use `relative` mode for project-relative timeframes ("Week 1", "Day 3")
- Use `absolute` mode for calendar dates
- Include 2–6 phases typical for the project size
- Each phase should have 1–3 milestones
- Add client obligations with deadlines and impact of delays
- Default assumptions: client feedback within 24–48h, access provided by Day 3

#### Pricing
- Group items by category for readability
- Use `one-time` for deliverables, `monthly` for retainers
- Mark non-essential items as `isOptional: true`
- Set document-level tax rate, not per-item (unless items have different rates)
- Keep descriptions clear and jargon-free

#### Team
- Include 1–5 key team members
- For each: name, role/title, 1–2 sentence bio highlighting relevant experience

#### Terms & Conditions
- Include: payment terms, IP ownership, confidentiality, termination clause, liability limitations
- Use structured formatting with numbered clauses
- Tone: formal, legal but readable

#### Contact
- Use the primary project contact person
- Include: full name, email, phone, full address

### Number & Currency Formatting

- Use the locale associated with the currency (e.g. `$1,234.56` for USD, `€1.234,56` for EUR)
- Always show the currency symbol
- Format: 2 decimal places for display, 4 for calculations

### Character Limits Enforcement

When generating content, respect these limits:

| Content Type | Max Length |
|-------------|------------|
| Executive summary | 900 characters |
| Category title | 50 characters |
| Task description | 100 characters |
| Task detail | 200 characters |
| Deliverable name | 100 characters |
| Exclusion/Assumption | 200 characters |
| Acceptance criteria | 500 characters |
| Phase title | 50 characters |
| Milestone title | 100 characters |
| Milestone description | 200 characters |
| Pricing item description | 200 characters |
| Billing milestone label | 100 characters |
| Billing note | 500 characters |

### Rich Text Content

Fields marked as "rich text (HTML)" support Tiptap editor output:

- **Allowed HTML:** `<p>`, `<h1>`–`<h6>`, `<strong>`, `<em>`, `<ul>`, `<ol>`, `<li>`, `<a>`, `<blockquote>`, `<code>`
- **No raw HTML** — Tiptap generates clean semantic HTML
- **Plain text fallback:** If no formatting needed, pass plain string

### Example Quotation JSON

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "E-Commerce Platform Redesign",
  "clientId": "client-uuid-here",
  "clientName": "Acme Corp",
  "currency": "USD",
  "countryCode": "US",
  "tax_rate": 10,
  "theme": {
    "primaryColor": "#2563eb",
    "secondaryColor": "#f8fafc",
    "headingFont": "inter",
    "bodyFont": "inter",
    "spacing": "standard",
    "preset": "corporate"
  },
  "sections": [
    {
      "id": "sec-1",
      "type": "cover",
      "label": "Cover Page",
      "isVisible": true,
      "order": 1,
      "data": {
        "projectTitle": "E-Commerce Platform Redesign",
        "subtitle": "Modernizing your online storefront for 3x conversion improvement",
        "clientName": "Acme Corp"
      }
    },
    {
      "id": "sec-2",
      "type": "about",
      "label": "About Us",
      "isVisible": true,
      "order": 2,
      "data": {
        "content": "<p>We are a leading digital agency specializing in e-commerce solutions...</p>"
      }
    },
    {
      "id": "sec-3",
      "type": "pricing",
      "label": "Pricing",
      "isVisible": true,
      "order": 3,
      "data": {
        "items": [
          {
            "id": "item-1",
            "description": "UX Research & Audit",
            "quantity": 1,
            "unitPrice": 4500,
            "taxRate": 10,
            "isOptional": false,
            "category": "Design",
            "billingType": "one-time"
          },
          {
            "id": "item-2",
            "description": "Frontend Development (React)",
            "quantity": 1,
            "unitPrice": 15000,
            "taxRate": 10,
            "isOptional": false,
            "category": "Development",
            "billingType": "milestone"
          },
          {
            "id": "item-3",
            "description": "SEO Optimization Package",
            "quantity": 1,
            "unitPrice": 2500,
            "taxRate": 10,
            "isOptional": true,
            "category": "Marketing",
            "billingType": "one-time"
          }
        ],
        "discountType": "percentage",
        "discountValue": 10,
        "billing": {
          "enabled": true,
          "type": "one-time",
          "milestones": [
            {
              "id": "ms-1",
              "label": "Project Confirmation",
              "percentage": 30,
              "amountOverride": null
            },
            {
              "id": "ms-2",
              "label": "Core Development Completion",
              "percentage": 40,
              "amountOverride": null
            },
            {
              "id": "ms-3",
              "label": "Final Testing & Delivery",
              "percentage": 30,
              "amountOverride": null
            }
          ],
          "note": "Development work begins after receipt of the initial payment."
        }
      }
    }
  ],
  "createdAt": "2026-09-14T00:00:00Z",
  "updatedAt": "2026-09-14T00:00:00Z"
}
```
