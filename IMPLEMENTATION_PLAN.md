# KaosDigital Features Integration Plan

## Overview

Integrate all 6 KaosDigital SaaS MVPs into the kaosnet Next.js 16 application using the Luminary template design system.

## Architecture

### Current State

- kaosnet: Next.js 16 App Router with Luminary CSS theme
- Existing `/conversion-platform` route with basic pages
- Luminary components in `src/components/luminary/`
- Design system: shadcn/ui, oxlint, TypeScript 7 strict

### Target State

Unified multi-tenant SaaS platform at `/platform` with:

- AI Receptionist (lead intake, FAQ, SMS routing)
- Booking & CRM Portal (calendar, reminders, CRM)
- Client Analytics (KPI dashboard, ROI, attribution)
- Review Automation (review requests, sentiment, monitoring)
- Conversion Platform CMS (content, SEO, billing)
- All styled with Luminary theme

## Implementation Phases

### Phase 1: Core Infrastructure

1. **Database Layer** - Prisma schema for multi-tenant data
2. **API Routes** - REST endpoints for each feature
3. **Auth** - Tenant switching, session management
4. **Shared Types** - TypeScript interfaces for all entities

### Phase 2: Feature Components (Luminary-styled)

1. **AI Receptionist Dashboard** - Lead list, inbound handler, qualification
2. **Booking Portal** - Calendar view, booking management, CRM
3. **Analytics Dashboard** - KPI cards, charts, attribution
4. **Review Automation** - Campaign manager, sentiment routing
5. **Conversion CMS** - Content editor, SEO controls, billing

### Phase 3: Platform Integration

1. **Navigation** - Unified sidebar/header with tenant switcher
2. **Landing Page** - Marketing page at `/platform`
3. **Routing** - Deep links to each feature
4. **Responsive** - Mobile-first Luminary styling

### Phase 4: Verification

1. Lint, typecheck, format
2. Unit tests for logic
3. E2E tests for critical flows
4. Lighthouse budgets

## File Structure

```
src/
├── app/
│   ├── platform/
│   │   ├── page.tsx                    # Platform landing
│   │   ├── layout.tsx                  # Platform layout with nav
│   │   ├── ai-receptionist/
│   │   │   ├── page.tsx
│   │   │   └── components/
│   │   ├── booking/
│   │   │   ├── page.tsx
│   │   │   └── components/
│   │   ├── analytics/
│   │   │   ├── page.tsx
│   │   │   └── components/
│   │   ├── reviews/
│   │   │   ├── page.tsx
│   │   │   └── components/
│   │   └── cms/
│   │       ├── page.tsx
│   │       └── components/
│   └── api/
│       ├── platform/
│       │   ├── tenants/
│       │   ├── leads/
│       │   ├── bookings/
│       │   ├── analytics/
│       │   ├── reviews/
│       │   └── billing/
├── components/
│   ├── platform/
│   │   ├── PlatformNav.tsx
│   │   ├── TenantSwitcher.tsx
│   │   ├── ai-receptionist/
│   │   ├── booking/
│   │   ├── analytics/
│   │   ├── reviews/
│   │   └── cms/
│   └── luminary/ (existing)
├── lib/
│   ├── platform/
│   │   ├── db.ts
│   │   ├── auth.ts
│   │   ├── types.ts
│   │   └── utils.ts
│   └── ... (existing)
└── content/
    └── platform/ (copy for platform sections)
```

## Data Models

### Tenant

- id, name, slug, vertical, domain
- branding: heroHeadline, heroSub, themeColor, services
- contact: phone, email, address, hours
- SEO: metaTitle, metaDescription, schemaType
- subscription: plan, billingStatus

### Lead

- id, tenantId, name, phone, email, service, message, status, createdAt

### Booking

- id, tenantId, customerName, date, time, service, status

### Review Campaign

- id, tenantId, customer, phone, rating, status, platform

### Analytics

- totalVisitors, uniqueVisitors, leadCount, bookingCount, conversionRate, clickToCall, clickToText

## API Endpoints

| Feature         | Endpoints                                                                 |
| --------------- | ------------------------------------------------------------------------- |
| Tenants         | GET/PUT /api/platform/tenants/:id                                         |
| AI Receptionist | GET/POST /api/platform/leads, PATCH /api/platform/leads/:id/status        |
| Booking         | GET/POST /api/platform/bookings                                           |
| Analytics       | GET /api/platform/analytics/:tenantId                                     |
| Reviews         | GET/POST /api/platform/reviews                                            |
| Billing         | GET/POST /api/platform/billing/:tenantId                                  |
| CMS             | POST /api/platform/tenants/:id/cms, GET/PUT /api/platform/tenants/:id/seo |

## Luminary Styling Guidelines

- Use existing CSS variables from `luminary.css`
- Follow component patterns: `.luminary-section`, `.luminary-card`, `.luminary-btn-primary`
- Dark theme: `--base-deep`, `--base-mid`, `--accent`
- Reveal animations: `.luminary-reveal`, `.luminary-reveal-d1-4`
- Responsive: mobile-first, breakpoints at 768px, 1024px
- No arbitrary Tailwind values - use design tokens only

## Success Criteria

- [ ] All 6 features accessible from unified platform
- [ ] Luminary styling consistent across all pages
- [ ] Multi-tenant switching works
- [ ] API endpoints return typed responses
- [ ] Build passes: lint, typecheck, format, test, e2e
- [ ] Lighthouse: Performance ≥90, Accessibility ≥95, SEO 100
