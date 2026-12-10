---
title: 'County SEO Lead-Gen Platform'
template: prd
label: 'Initiative PRD'
version: 1.5.0
status: in-progress
created: '2026-12-07'
updated: '2026-12-07'
type: initiative
---

<!-- purpose: The contract several epics build under: what the work is for, how success is graded, what none of them may break, and how it splits. -->
<!-- stance: This document stays thin. Sort every detail by how far a change to it would reach: what several epics must agree on belongs here, and what touches one epic is saved for that epic and kept out of every other section. -->

# County SEO Lead-Gen Platform

## Table of Contents

## Problem and users

**Reader & inputs:** This PRD is the initiative contract for the County SEO Lead-Gen Platform. It builds on the existing county SEO rankings engine (already wired in the codebase at `src/lib/seo-rankings`). No parent `prd-program` exists.

**Problem:** Rural local business owners in our county have no visibility into their search rankings versus competitors. They don't know what customers are searching for, and they only trust word-of-mouth recommendations. Existing SEO tools are too complex, too expensive, and not localized. They need a simple, free entry point that shows them exactly where they stand — and a trustworthy path to fix it.

**Why now:** County-level SEO data is now accessible via our wired-in rankings engine. The rural SMB market is underserved by national tools. Word-of-mouth distribution means a product that creates "did you see where I ranked?" moments spreads itself.

**Who it serves:**

- **Primary:** Rural local business owners (plumbers, electricians, restaurants, HVAC, dentists, auto repair) — 50-500 employees, $1M-$50M revenue, non-technical, time-poor, trust peers not ads
- **Secondary:** Marketing agencies serving rural markets (future: white-label the platform)
- **Non-users:** Enterprise chains, e-commerce-only businesses, businesses outside target counties

## OKRs

### O1: Prove the lead-gen flywheel works

| ID    | Key Result                               | Today | Passable | Good   | Excellent |
| ----- | ---------------------------------------- | ----- | -------- | ------ | --------- |
| OKR-1 | Leads captured from free rankings widget | 0     | 50/mo    | 150/mo | 300/mo    |
| OKR-2 | Lead-to-booked-call conversion rate      | N/A   | 15%      | 25%    | 35%       |
| OKR-3 | Booked-call-to-paid-service conversion   | N/A   | 20%      | 35%    | 50%       |

### O2: Deliver service quality that drives word-of-mouth

| ID    | Key Result                                | Today | Passable | Good | Excellent |
| ----- | ----------------------------------------- | ----- | -------- | ---- | --------- |
| OKR-4 | Client NPS (post-service)                 | N/A   | 40       | 60   | 75        |
| OKR-5 | Referral rate (clients who refer ≥1 peer) | 0%    | 15%      | 30%  | 50%       |

### O3: Operational readiness for scale

| ID    | Key Result                                          | Today         | Passable | Good  | Excellent |
| ----- | --------------------------------------------------- | ------------- | -------- | ----- | --------- |
| OKR-6 | Time from lead capture to audit delivery            | Manual (days) | <4 hrs   | <1 hr | <15 min   |
| OKR-7 | Service delivery margin (revenue - contractor cost) | N/A           | 40%      | 55%   | 70%       |

## Scope and non-goals

**In now (MVP):**

- County SEO rankings widget (public, no auth) — search by business name/category
- Lead capture form (name, email, phone, business name, website)
- Automated SEO audit report generation (technical, on-page, local, competitors)
- Lead nurture email sequence (3 emails over 7 days)
- Appointment scheduling (Calendly/Cal.com embed) for discovery calls
- Service catalog pages (SEO audit, optimization, web design, local listings)
- Admin dashboard: lead list, status, notes, pipeline value
- Client portal (MVP): view reports, schedule, invoices

**Later (post-MVP, each with trigger):**

- Multi-county expansion — when OKR-1 Excellent sustained 3 months
- White-label for agencies — when 3+ agencies request it
- Automated optimization execution (not just reports) — when OKR-7 >55% proven
- Client portal: task board, messaging, file sharing — when >20 active clients
- Mobile app for business owners — when >100 active clients

**Never:**

- National/metro SEO (dilutes county focus)
- DIY SEO tooling for business owners (they won't use it)
- Ad management / PPC (different skillset, different trust model)
- Competing with agencies — we partner with them

**Existing product table:** N/A (greenfield).

**Ambition check:** 7 capabilities in MVP is aggressive for a solo/small team. The **Web Design** and **Client Portal** capabilities could wait for Epic 2. First release should be: Rankings Widget → Lead Capture → Audit Report → Scheduling → Nurture. That's 5 capabilities, one epic.

## Invariants

- **INV-1 — County data isolation:** IF a business is searched, THEN the system shall return rankings only for the configured target county(ies), never national or adjacent counties.
- **INV-2 — Lead ownership:** IF a lead is captured, THEN the lead record shall be immutable and owned by the capturing agent/agency; no cross-contamination between future white-label tenants.
- **INV-3 — Report accuracy:** IF an audit report is generated, THEN every claim in it shall be traceable to a live data source (crawl, API, GBP) with timestamp.
- **INV-4 — No spam nurture:** IF a lead opts out, THEN all automated sequences shall stop within 5 minutes; no "one last email" exceptions.
- **INV-5 — Service boundary:** IF a service is sold, THEN the scope, deliverables, timeline, and price shall be documented in the client portal before work begins.
- **INV-6 — Word-of-mouth mechanic:** IF a business completes a ranking cycle, THEN they shall receive a shareable, branded result card (image + link) — no login required to view.

## Shared nouns and seams

| Noun                 | Description                                                         | Major States                                             | Record Owner    |
| -------------------- | ------------------------------------------------------------------- | -------------------------------------------------------- | --------------- |
| **Business**         | Local business entity (name, address, phone, website, category)     | Discovered, Claimed, Enriched, Active, Churned           | Rankings Engine |
| **Ranking Snapshot** | Weekly position for keyword set vs. competitors                     | Generated, Published, Shared, Archived                   | Rankings Engine |
| **Lead**             | Inbound contact from rankings widget                                | New, Enriched, Nurturing, Qualified, Booked, Lost        | Lead Capture    |
| **Audit Report**     | Automated SEO analysis (technical, on-page, local, competitive)     | Generating, Ready, Delivered, Viewed, Accepted           | Audit Engine    |
| **Service**          | Sellable offering (Audit, Optimization, Web Design, Local Listings) | Draft, Published, Sold, In Progress, Delivered, Invoiced | Service Catalog |
| **Appointment**      | Scheduled discovery or delivery call                                | Requested, Confirmed, Completed, No-Show, Rescheduled    | Scheduling      |
| **Client**           | Lead that purchased ≥1 service                                      | Onboarding, Active, Renewal, Churned                     | Client Portal   |

**ER Diagram:**

```mermaid
erDiagram
    Business ||--o{ RankingSnapshot : "has"
    Business ||--o| Lead : "generates"
    Lead ||--o{ AuditReport : "receives"
    Lead ||--o| Appointment : "books"
    Lead ||--o| Client : "converts to"
    Client ||--o{ Service : "purchases"
    Service ||--o{ Appointment : "includes"
```

**Seams (external systems):**

| System                               | What Crosses                                    | Owner (Other Side) |
| ------------------------------------ | ----------------------------------------------- | ------------------ |
| **Google Business Profile API**      | Business location, reviews, photos, hours       | Google             |
| **Semrush/Ahrefs/DataForSEO API**    | Keyword volumes, competitor rankings, backlinks | Vendor             |
| **Cal.com / Calendly**               | Availability slots, booking confirmations       | Scheduling vendor  |
| **Email provider (Resend/SendGrid)** | Nurture sequences, transactional emails         | Email vendor       |
| **Stripe**                           | Invoices, payments, subscriptions               | Stripe             |
| **Contractor portal (future)**       | Work orders, deliverables, status               | Contractor team    |

**Flowchart:**

```mermaid
flowchart LR
    subgraph External
        GBP[Google Business Profile]
        SEOAPI[SEO Data APIs]
        CAL[Cal.com]
        EMAIL[Email Provider]
        STRIPE[Stripe]
    end
    RankingsEngine[Rankings Engine] --> GBP
    RankingsEngine --> SEOAPI
    AuditEngine[Audit Engine] --> SEOAPI
    LeadCapture[Lead Capture] --> EMAIL
    Scheduling[Scheduling] --> CAL
    Billing[Billing] --> STRIPE
    ClientPortal[Client Portal] -.-> AuditEngine
    ClientPortal -.-> Scheduling
```

## Journeys

**UJ-1 — "Curious Owner" (Cold → Lead)**

> _Persona: Sarah, owns a 12-person HVAC company. Heard from a peer "check your ranking."_

1. Visits county-rankings.com → searches "HVAC [County]"
2. Sees her business at position 14/47 for "AC repair [County]" — top competitor at #2
3. Clicks "Get my free audit" → fills lead form (name, email, phone, business, website)
4. Receives instant "Audit started" confirmation + email #1: "Here's what we're checking"
5. **Epic: Rankings Widget, Lead Capture, Audit Engine**

**UJ-2 — "Skeptical Buyer" (Lead → Paid)**

> _Persona: Mike, plumbing owner. Got audit, unsure if it's worth paying._

1. Receives audit report email (PDF + portal link) — 12 pages, prioritized issues, competitor gaps
2. Email #2 (day 2): "3 quick wins you can do today" + case study of similar business
3. Email #3 (day 5): "Book a 15-min call to walk through your report"
4. Books call via embedded scheduler → discovery call → proposal sent via portal
5. Signs proposal + pays deposit → becomes Client
6. **Epic: Audit Report, Nurture, Scheduling, Service Catalog**

**UJ-3 — "Happy Client" (Service → Referral)**

> _Persona: Sarah (from UJ-1), now 3 months in._

1. Receives monthly ranking snapshot — moved from #14 to #6
2. Gets shareable result card: "We jumped 8 spots in 90 days" — posts in local FB group
3. Peer messages "how'd you do that?" → Sarah sends portal link
4. **Epic: Rankings Widget (shareable cards), Client Portal**

## Capabilities Matrix

| ID    | Capability                                                          | Owning Epics | OKRs Moved          |
| ----- | ------------------------------------------------------------------- | ------------ | ------------------- |
| CAP-1 | County Rankings Widget (public search, shareable result cards)      | E01, E03     | OKR-1, OKR-4, OKR-6 |
| CAP-2 | Lead Capture & Enrichment (form, auto-enrichment from GBP/website)  | E01          | OKR-1, OKR-6        |
| CAP-3 | Automated SEO Audit Report (technical, on-page, local, competitive) | E01          | OKR-1, OKR-2, OKR-6 |
| CAP-4 | Lead Nurture Sequences (email, SMS optional)                        | E01          | OKR-2               |
| CAP-5 | Appointment Scheduling (discovery + delivery calls)                 | E01          | OKR-2, OKR-3        |
| CAP-6 | Service Catalog & Proposals (pricing, scope, e-sign)                | E01, E02     | OKR-3, OKR-7        |
| CAP-7 | Client Portal (reports, schedule, invoices, tasks)                  | E02          | OKR-4, OKR-5, OKR-7 |
| CAP-8 | Web Design Service Delivery (project mgmt, handoff)                 | E02          | OKR-3, OKR-7        |
| CAP-9 | Multi-county / White-label Tenancy                                  | E03          | OKR-1 (future)      |

## Epic map

### E01: Lead-Gen Flywheel (MVP)

**Folder:** `epic-leadgen-flywheel`
**Owns:** CAP-1, CAP-2, CAP-3, CAP-4, CAP-5, CAP-6 (core)
**Delivers:** Public rankings widget → lead capture → automated audit → nurture → booked calls → signed proposals
**For:** Rural business owners (free) + Agency owner (pipeline)
**Done when:** 50 leads/mo, 15% book calls, 20% close, audit delivery <4 hrs
**Moves:** OKR-1, OKR-2, OKR-3, OKR-6
**Needs from E02:** Client portal for proposal delivery (can use Cal.com + PDF email for MVP)
**Saved for this epic:**

- Rankings widget must be sub-2-second load, mobile-first, no JS required for core view
- Audit report template: executive summary (1 page), technical (3), on-page (3), local (2), competitive (2), prioritized action plan (1)
- Nurture sequence: Day 0 (audit started), Day 2 (quick wins), Day 5 (book call), Day 10 (case study), Day 14 (last chance)
- Lead enrichment: auto-fetch GBP data, website meta, tech stack on form submit
- Shareable result card: branded PNG + unique URL, no auth to view

### E02: Service Delivery & Client Portal

**Owns:** CAP-6 (full), CAP-7, CAP-8
**Delivers:** Client portal (reports, tasks, schedule, invoices), web design project management, service delivery workflow
**For:** Paying clients + Agency team
**Done when:** Portal live for all active clients, web design projects trackable, margin >40%
**Moves:** OKR-3, OKR-4, OKR-5, OKR-7
**Needs from E01:** Lead-to-client conversion flow, audit report data structure
**Saved for this epic:**

- Portal: magic-link auth (no passwords), dashboard shows ranking trend, open tasks, next appointment, unpaid invoices
- Web design: phase-gated (discovery → wireframes → design → build → launch), client approvals at each gate
- Contractor work orders: assign, track, review, approve — separate from client view

### E03: Scale & Distribution

**Owns:** CAP-1 (enhanced), CAP-9
**Delivers:** Multi-county support, white-label tenant isolation, agency partner dashboard
**For:** Agency owner (new revenue), partner agencies
**Done when:** 3+ counties live, 1+ white-label tenant, partner dashboard shows their leads
**Moves:** OKR-1 (future scale), OKR-5 (referral channel)
**Needs from E01/E02:** Tenant isolation in data model, branding/config per tenant
**Saved for this epic:**

- Tenant config: county list, branding, pricing, service catalog, email domain
- Partner dashboard: their leads, their clients, their revenue share
- County expansion playbook: data sourcing, competitor density threshold, launch checklist

## Deferred decisions and risks

| ID   | Decision / Question                                                               | Owner             | Needed By |
| ---- | --------------------------------------------------------------------------------- | ----------------- | --------- |
| OQ-1 | Which SEO data API vendor (DataForSEO vs Semrush vs Ahrefs vs custom crawl)?      | Technical lead    | E01 start |
| OQ-2 | Email provider: Resend vs SendGrid vs Postmark?                                   | Technical lead    | E01 start |
| OQ-3 | Scheduling: Cal.com (self-hosted) vs Calendly (SaaS)?                             | Founder           | E01 start |
| OQ-4 | Payment: Stripe only or add ACH/invoice for larger contracts?                     | Founder           | E02 start |
| OQ-5 | Contractor management: build vs buy (Linear, Plane, custom)?                      | Founder           | E02 start |
| OQ-6 | White-label pricing model: rev-share vs flat fee vs per-lead?                     | Founder           | E03 start |
| OQ-7 | County expansion criteria: min businesses? competitor density? data availability? | Founder + Analyst | E03 start |

**Risks:**

| Risk                                             | Mitigation                                                                                                |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| SEO API costs exceed margins at scale            | Start with DataForSEO pay-as-you-go; build caching layer; negotiate volume pricing at 10k req/mo          |
| Rural businesses don't convert from free to paid | Build "quick wins" into audit report; case studies from day 1; money-back guarantee on first service      |
| Word-of-mouth doesn't materialize                | Instrument shareable card clicks; A/B card designs; seed with 5 known advocates                           |
| Single-founder bottleneck on service delivery    | Document SOPs from first 5 clients; hire contractor #1 at 10 active clients; build portal to reduce admin |
| County data quality gaps (GBP coverage, etc.)    | Validate data coverage for target county before launch; manual fallback for missing data                  |

**Gates:**

| Gate                            | Owner          | Needed By |
| ------------------------------- | -------------- | --------- |
| E01 code complete               | Technical lead | Week 6    |
| E01 beta with 5 real businesses | Founder        | Week 8    |
| E01 launch (public)             | Founder        | Week 10   |
| E02 client portal v1            | Technical lead | Week 14   |
| E03 white-label pilot           | Founder        | Month 6   |

---

_This PRD is ready to slice. The first epic (E01: Lead-Gen Flywheel) is chosen. Next step: create `prd-epic` for E01 with Sofia (bmad-agent-po)._
