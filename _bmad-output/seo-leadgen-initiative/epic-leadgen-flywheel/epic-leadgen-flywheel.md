---
title: 'E01: Lead-Gen Flywheel'
template: prd-epic
label: 'Epic PRD'
version: 1.2.0
status: in-progress
created: '2026-12-07'
updated: '2026-12-07'
type: epic
---

<!-- purpose: Everything needed to build the lead-gen flywheel capability and prove it worked. -->
<!-- stance: Go deep, inside this epic only. Inherits from parent PRD: cites OKRs, invariants, nouns by short handle and ID. -->

# E01: Lead-Gen Flywheel

## Table of Contents

## Context

**Parent PRD:** `../initiative-seo-leadgen/prd-seo-leadgen.md`

**Epic objective:** Build the complete lead-gen flywheel — public county SEO rankings widget that captures leads, enriches them, generates automated audit reports, nurtures via email sequence, schedules discovery calls, and converts to signed proposals.

**Owned capabilities (from parent):**

- **CAP-1** — County Rankings Widget (public search, shareable result cards)
- **CAP-2** — Lead Capture & Enrichment (form, auto-enrichment from GBP/website)
- **CAP-3** — Automated SEO Audit Report (technical, on-page, local, competitive)
- **CAP-4** — Lead Nurture Sequences (email, SMS optional)
- **CAP-5** — Appointment Scheduling (discovery + delivery calls)
- **CAP-6 (core)** — Service Catalog & Proposals (pricing, scope, e-sign)

**OKRs this epic moves (target bands for MVP):**

- **OKR-1** — Leads captured: 50/mo (Passable) — measured by lead capture form submissions
- **OKR-2** — Lead-to-booked-call: 15% (Passable) — measured by scheduled appointments / leads
- **OKR-3** — Booked-call-to-paid: 20% (Passable) — measured by signed proposals / booked calls
- **OKR-6** — Audit delivery time: <4 hrs (Passable) — measured by timestamp diff (lead capture → report ready)

**Binding invariants (cited from parent verbatim):**

- **INV-1 — County data isolation:** IF a business is searched, THEN the system shall return rankings only for the configured target county(ies), never national or adjacent counties.
- **INV-2 — Lead ownership:** IF a lead is captured, THEN the lead record shall be immutable and owned by the capturing agent/agency; no cross-contamination between future white-label tenants.
- **INV-3 — Report accuracy:** IF an audit report is generated, THEN every claim in it shall be traceable to a live data source (crawl, API, GBP) with timestamp.
- **INV-4 — No spam nurture:** IF a lead opts out, THEN all automated sequences shall stop within 5 minutes; no "one last email" exceptions.
- **INV-5 — Service boundary:** IF a service is sold, THEN the scope, deliverables, timeline, and price shall be documented in the client portal before work begins.
- **INV-6 — Word-of-mouth mechanic:** IF a business completes a ranking cycle, THEN they shall receive a shareable, branded result card (image + link) — no login required to view.

**Out of scope for this epic (deferred to E02/E03):**

- Full client portal (magic-link auth, dashboard, tasks, invoices) — E02
- Web design service delivery project management — E02
- Contractor work order system — E02
- Multi-county / white-label tenancy — E03
- Automated optimization execution — E03

## Invariants

_All binding invariants are inherited from parent PRD. No additional local invariants for this epic._

## Journeys and flows

### E01-UJ-1 — "Curious Owner Discovers Their Ranking"

> _Persona: Sarah, owns 12-person HVAC company. Heard from a peer "check your ranking."_

1. **Starts:** Visits `county-rankings.com` on mobile, searches "HVAC [County]"
2. **Sees:** Her business at position 14/47 for "AC repair [County]" — top competitor at #2. Load <2s, no JS required for core view. (E01-REQ-01, E01-REQ-02)
3. **Acts:** Clicks "Get my free audit" → fills lead form (name, email, phone, business name, website). Form pre-fills from GBP if matched. (E01-REQ-03, E01-REQ-04, E01-REQ-05)
4. **Receives:** Instant "Audit started" confirmation on screen + email #1: "Here's what we're checking" (audit scope, timeline, what data sources). (E01-REQ-06, E01-REQ-07)
5. **Value moment:** Sees her exact position vs. competitors in <10 seconds, zero friction to request audit.
6. **Resolution:** Lead captured, enrichment queued, audit generation triggered. (E01-REQ-08, E01-REQ-09)

**Alternate flow:** Business not in GBP index → manual entry allowed, enrichment runs on website URL only. (E01-REQ-10)

### E01-UJ-2 — "Lead Receives Automated Audit Report"

> _Persona: Mike, plumbing owner. Submitted form, waiting for audit._

1. **Starts:** Lead captured, enrichment complete (GBP data, website meta, tech stack fetched). (E01-REQ-11)
2. **System:** Audit engine runs — technical crawl, on-page analysis, local signals (GBP, citations), competitor gap analysis for top 5 keywords. (E01-REQ-12, E01-REQ-13)
3. **Delivers:** Report ready <4 hrs → email with PDF (12 pages: exec summary 1, technical 3, on-page 3, local 2, competitive 2, action plan 1) + portal link (Cal.com + PDF for MVP). (E01-REQ-14, E01-REQ-15, E01-REQ-16)
4. **Value moment:** Sees prioritized issues with competitor gaps — "Competitor X ranks #1 for 'emergency plumber [County]' because they have 47 GBP reviews vs your 12."
5. **Resolution:** Report delivered, nurture sequence Day 0 sent, lead status = "Report Delivered". (E01-REQ-17)

**Alternate flow:** Audit fails (API timeout, crawl blocked) → email "Your audit is taking longer, we'll have it by EOD" + manual fallback trigger. (E01-REQ-18)

### E01-UJ-3 — "Nurture Sequence Drives Booking"

> _Persona: Mike (from UJ-2), got audit, unsure if worth paying._

1. **Starts:** Day 0 — audit delivered, nurture email #1 sent (audit scope recap). (E01-REQ-19)
2. **Day 2:** Email #2 — "3 quick wins you can do today" (specific to their audit: fix title tags, add GBP photos, claim citation). Includes case study of similar business. (E01-REQ-20)
3. **Day 5:** Email #3 — "Book a 15-min call to walk through your report" → embedded Cal.com scheduler. (E01-REQ-21, E01-REQ-22)
4. **Acts:** Books call → confirmation email + calendar invite. Lead status = "Booked". (E01-REQ-23)
5. **Value moment:** Low-friction path from "here's what's wrong" to "talk to an expert" — no sales pressure, just help.
6. **Resolution:** Discovery call held → proposal generated from service catalog → sent via email (PDF) + Cal.com link for MVP. (E01-REQ-24, E01-REQ-25)

**Alternate flow:** No booking by Day 10 → Email #4: case study deep-dive. Day 14 → Email #5: "Last chance this month" with limited-offer framing. Opt-out at any point stops sequence. (E01-REQ-26, E01-REQ-27)

### E01-UJ-4 — "Proposal to Paid Client"

> _Persona: Mike, booked call, ready to decide._

1. **Starts:** Discovery call completes → needs documented, service selected (Audit $497, Optimization $1,500/mo, Web Design $3,500, Local Listings $297/mo). (E01-REQ-28)
2. **System:** Proposal generated from catalog — scope, deliverables, timeline, price, terms. E-sign via DocuSign/HelloSign (or PDF reply for MVP). (E01-REQ-29, E01-REQ-30)
3. **Acts:** Signs proposal + pays 50% deposit (Stripe). Lead status = "Client", client record created. (E01-REQ-31, E01-REQ-32)
4. **Value moment:** Clear scope, fixed price, instant start — no ambiguity.
5. **Resolution:** Onboarding email sent, service delivery kicks off (E02 territory). (E01-REQ-33)

### E01-UJ-5 — "Shareable Result Card Drives Word-of-Mouth"

> _Persona: Sarah (from UJ-1), 3 months in, ranking improved._

1. **Starts:** Monthly ranking snapshot generated — moved from #14 to #6 for "AC repair [County]". (E01-REQ-34)
2. **System:** Generates branded shareable card (PNG + unique URL) — "We jumped 8 spots in 90 days" with logo, county badge, timestamp. No auth to view. (E01-REQ-35, E01-REQ-36)
3. **Acts:** Sarah posts card in local FB business group. Peer messages "how'd you do that?" → Sarah sends link. (E01-REQ-37)
4. **Value moment:** Zero-friction proof that creates peer referrals — the flywheel's distribution engine.
5. **Resolution:** Referral traffic attributed via UTM on card URL. Lead status for peer = "Referred". (E01-REQ-38)

**Journey flowchart:**

```mermaid
flowchart TD
    A[Search Ranking] --> B[See Position]
    B --> C[Click Get Audit]
    C --> D[Fill Form]
    D --> E[Lead Captured]
    E --> F[Enrichment]
    F --> G[Audit Generation]
    G --> H[Report Delivered <4hrs]
    H --> I[Day 0 Email]
    I --> J[Day 2 Quick Wins]
    J --> K[Day 5 Book Call]
    K --> L{Books Call?}
    L -->|Yes| M[Discovery Call]
    L -->|No| N[Day 10 Case Study]
    N --> O[Day 14 Last Chance]
    O --> L
    M --> P[Proposal Sent]
    P --> Q[Sign + Deposit]
    Q --> R[Client Created]
    R --> S[Service Delivery E02]
    H --> T[Monthly Snapshot]
    T --> U[Shareable Card]
    U --> V[Peer Referral]
    V --> A
```

## Requirements

### Happy-path behavior

- **E01-REQ-01 — Public ranking search:** The system shall accept a business name or category query and return the business's position for the top 20 county-relevant keywords within 2 seconds.
- **E01-REQ-02 — No-JS core view:** The rankings results page shall render the position, competitor comparison, and "Get my free audit" CTA without requiring JavaScript execution.
- **E01-REQ-03 — Lead capture form:** The system shall collect name, email, phone, business name, and website URL via a single-page form with client-side validation.
- **E01-REQ-04 — GBP pre-fill:** IF the business name matches a Google Business Profile in the target county, THEN the form shall pre-fill address, phone, website, and category from GBP.
- **E01-REQ-05 — Lead persistence:** On form submit, the system shall create an immutable lead record with timestamp, source (rankings widget), and all form fields within 500ms.
- **E01-REQ-06 — Instant confirmation:** On lead creation, the system shall display an "Audit started" confirmation with estimated delivery time and send email #1 within 2 minutes.
- **E01-REQ-07 — Email #1 content:** Email #1 shall include audit scope (technical, on-page, local, competitive), data sources used, and estimated delivery window.
- **E01-REQ-08 — Enrichment trigger:** On lead creation, the system shall queue enrichment jobs for GBP data, website meta scrape, and tech stack detection.
- **E01-REQ-09 — Audit generation trigger:** On lead creation, the system shall queue the automated audit report generation job.
- **E01-REQ-10 — Manual fallback:** IF no GBP match exists, THEN the system shall accept manual entry and run enrichment on the provided website URL only.
- **E01-REQ-11 — Enrichment completion:** The system shall complete GBP fetch, website meta extraction, and tech stack detection before audit generation begins.
- **E01-REQ-12 — Technical audit scope:** The audit engine shall crawl the website (max 500 pages) and analyze: indexability, Core Web Vitals, structured data, sitemap/robots, internal linking, redirect chains.
- **E01-REQ-13 — Local & competitive audit scope:** The audit engine shall analyze GBP completeness (categories, photos, hours, posts, Q&A), citation consistency (top 50 directories), review velocity/sentiment, and top 5 competitor keyword gaps for county-relevant terms.
- **E01-REQ-14 — Report delivery time (OKR-6):** The system shall deliver the completed audit report within 4 hours of lead capture for ≥90% of leads.
- **E01-REQ-15 — Report structure:** The audit report shall contain exactly 6 sections in order: Executive Summary (1 page), Technical Analysis (3), On-Page Analysis (3), Local Signals (2), Competitive Gap (2), Prioritized Action Plan (1).
- **E01-REQ-16 — Report delivery channels:** The system shall deliver the report via email (PDF attachment + portal link) and make it accessible via the Cal.com booking page for MVP.
- **E01-REQ-17 — Nurture Day 0 trigger:** On report delivery, the system shall enroll the lead in the nurture sequence and send Day 0 email within 30 minutes.
- **E01-REQ-18 — Audit failure handling:** IF audit generation exceeds 4 hours or fails, THEN the system shall send a "still working" email with revised ETA and alert the admin dashboard for manual intervention.
- **E01-REQ-19 — Nurture Day 0 content:** Day 0 email shall recap audit scope, highlight top 3 findings, and link to full report.
- **E01-REQ-20 — Nurture Day 2 content:** Day 2 email shall provide 3 specific quick wins derived from the audit findings + one relevant case study (anonymized).
- **E01-REQ-21 — Nurture Day 5 CTA:** Day 5 email shall contain a single primary CTA: "Book your 15-minute report walkthrough" linking to the embedded Cal.com scheduler.
- **E01-REQ-22 — Scheduling integration:** The system shall embed Cal.com availability for discovery calls (15 min) and delivery calls (45 min) with timezone detection.
- **E01-REQ-23 — Booking confirmation:** On appointment booking, the system shall send confirmation email + calendar invite, update lead status to "Booked", and notify the assigned agent.
- **E01-REQ-24 — Proposal generation:** After discovery call, the system shall generate a proposal from the service catalog with scope, deliverables, timeline, price, and terms for the selected service(s).
- **E01-REQ-25 — Proposal delivery (MVP):** For MVP, the system shall deliver proposals via email (PDF) with Cal.com link for delivery call scheduling; full client portal deferred to E02.
- **E01-REQ-26 — Nurture Day 10 content:** Day 10 email shall send a detailed case study (anonymized) showing ROI for a similar business in the same category/county.
- **E01-REQ-27 — Nurture Day 14 content & opt-out:** Day 14 email shall use limited-offer framing ("2 spots left this month for implementation"); every nurture email shall include a one-click opt-out link that stops all future sequence emails within 5 minutes.
- **E01-REQ-28 — Service catalog:** The system shall maintain a service catalog with at least 4 services: SEO Audit ($497 one-time), SEO Optimization ($1,500/mo), Web Design ($3,500 one-time), Local Listings Management ($297/mo), each with defined scope and deliverables.
- **E01-REQ-29 — Proposal e-sign:** The system shall support e-signature via DocuSign/HelloSign integration (or PDF reply acceptance for MVP).
- **E01-REQ-30 — Proposal terms:** Every proposal shall include: scope of work, deliverables with acceptance criteria, timeline with milestones, price (deposit + balance), payment terms, termination clause, and IP ownership.
- **E01-REQ-31 — Deposit collection:** On proposal acceptance, the system shall collect 50% deposit via Stripe (credit card/ACH) before marking lead as "Client".
- **E01-REQ-32 — Client record creation:** On deposit confirmation, the system shall create a client record linked to the lead, with service(s) purchased, contract dates, and assigned delivery owner.
- **E01-REQ-33 — Onboarding kickoff:** On client creation, the system shall send onboarding email with next steps, delivery owner intro, and link to schedule delivery kickoff call.
- **E01-REQ-34 — Monthly ranking snapshot:** The system shall generate a monthly ranking snapshot for each client showing position trends for their tracked keyword set vs. top 3 competitors.
- **E01-REQ-35 — Shareable result card generation:** The system shall generate a branded PNG result card + unique public URL for each monthly snapshot showing: business name, county badge, keyword, starting position, current position, change (e.g., "+8 spots"), period, timestamp, and logo.
- **E01-REQ-36 — Public card access:** The result card URL shall be accessible without authentication and shall not expose any PII beyond what is on the card.
- **E01-REQ-37 — Referral attribution:** The result card URL shall include UTM parameters (source=referral, medium=card, campaign=monthly-snapshot) to attribute referral traffic.
- **E01-REQ-38 — Lead referral status:** When a new lead arrives via a referral UTM, the system shall tag the lead source as "Referred" and link to the referring client record.

### Failure modes & edge cases (promoted to IF-THEN requirements)

- **E01-REQ-39 — SEO API rate limit:** IF the SEO data API returns 429 (rate limit), THEN the system shall retry with exponential backoff (max 3 retries), cache last successful data for up to 24 hours, and alert admin if cache is stale >6 hours.
- **E01-REQ-40 — GBP API unavailable:** IF Google Business Profile API is unavailable, THEN the system shall use cached GBP data (max 7 days old) and flag the audit report with "GBP data may be stale" notice.
- **E01-REQ-41 — Crawl blocked/timeout:** IF the website crawl fails or times out (>5 min), THEN the system shall analyze available data (homepage only, sitemap, robots.txt) and note limitations in the report's Technical section.
- **E01-REQ-42 — Email bounce:** IF a nurture email bounces (hard), THEN the system shall pause the sequence for that lead, mark lead status "Email Invalid", and notify admin for manual review.
- **E01-REQ-43 — Cal.com webhook failure:** IF Cal.com booking webhook fails, THEN the system shall poll Cal.com API every 10 minutes for new bookings and reconcile; admin alert if unreconciled >1 hour.
- **E01-REQ-44 — Stripe payment failure:** IF deposit payment fails, THEN the system shall send "payment failed" email with retry link, hold proposal in "Pending Payment" for 48 hours, then expire with "Payment Timeout" email.
- **E01-REQ-45 — Duplicate lead:** IF a lead with the same email + business name exists within 30 days, THEN the system shall merge enrichment data, re-trigger audit if >7 days old, and not send duplicate Day 0 email.
- **E01-REQ-46 — Opt-out mid-sequence:** IF a lead clicks opt-out, THEN the system shall immediately unsubscribe them from all sequences, send confirmation "You've been unsubscribed", and never re-enroll without explicit re-consent.
- **E01-REQ-47 — County boundary enforcement (INV-1):** IF a search query returns results, THEN the system shall filter to only businesses physically located in or serving the configured target county(ies) based on GBP address and service area.
- **E01-REQ-48 — Lead immutability (INV-2):** IF a lead record exists, THEN the system shall never modify the original form submission fields; enrichment and status updates shall be appended as immutable events.
- **E01-REQ-49 — Report traceability (INV-3):** IF an audit report claim is made, THEN the report shall include a source reference (API endpoint, crawl URL, GBP field, timestamp) for every quantitative finding.
- **E01-REQ-50 — Nurture stop on opt-out (INV-4):** IF a lead opts out, THEN the system shall cancel all pending nurture emails for that lead within 5 minutes and log the opt-out timestamp.
- **E01-REQ-51 — Service boundary documentation (INV-5):** IF a proposal is generated, THEN it shall include a "Scope & Deliverables" section with acceptance criteria for each deliverable before e-sign is enabled.
- **E01-REQ-52 — Shareable card on cycle complete (INV-6):** IF a monthly ranking snapshot is generated for a client, THEN the system shall automatically generate the shareable result card and email it to the client within 1 hour.

## Rules, edge cases and failure modes

| Case                                   | System Response                                                                                               |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Search query returns zero matches      | Show "No ranking data yet — be the first to track [category] in [County]" with CTA to join waitlist           |
| Business claims existing lead          | Verify ownership via email/phone OTP; merge data; re-run audit if stale                                       |
| Lead submits form twice (double-click) | Idempotency key on form submit; second submit returns same lead ID, no duplicate emails                       |
| Audit report exceeds 12 pages          | Hard cap at 12 pages; overflow findings move to "Additional Observations" appendix (not emailed, portal only) |
| Cal.com fully booked (no slots)        | Show "Next available: [date]" with "Request earlier" button that alerts admin                                 |
| Stripe webhook duplicate charge        | Idempotency key on payment intent; refund duplicate automatically, notify admin                               |
| Competitor not in county index         | Exclude from competitive gap; note "Insufficient data for [competitor]" in report                             |
| Keyword volume = 0 (no search data)    | Flag as "Low volume — consider broader term"; still show position if ranking exists                           |
| Mobile viewport <375px                 | Rankings widget stacks vertically; form fields full-width; CTA sticky bottom                                  |
| Concurrent audit jobs >10              | Queue with priority: paid clients first, then leads by capture time; show queue position in admin             |

**State diagram (Lead lifecycle):**

```mermaid
stateDiagram-v2
    [*] --> New : Form submit
    New --> Enriching : Enrichment queued
    Enriching --> Enriched : GBP + website + tech stack done
    Enriched --> AuditGenerating : Audit queued
    AuditGenerating --> AuditReady : Report generated
    AuditReady --> ReportDelivered : Email sent
    ReportDelivered --> Nurturing : Day 0 sent
    Nurturing --> Booked : Cal.com booking
    Nurturing --> Lost : Opt-out / 30 days no action
    Booked --> DiscoveryDone : Call completed
    DiscoveryDone --> ProposalSent : Proposal generated
    ProposalSent --> Client : Deposit paid
    ProposalSent --> Lost : Expired / Declined
    Client --> [*] : Handoff to E02
```

## Instrumentation

| OKR                   | Measurement Requirement                                                                                                                                                 | Where Read                                | By Whom               |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | --------------------- |
| OKR-1 (Leads 50/mo)   | **E01-REQ-53 (OKR-1) — Lead capture count:** The system shall increment a daily counter on each successful lead form submission, exposed via /admin/metrics endpoint.   | Admin dashboard, daily cron               | Founder, weekly       |
| OKR-2 (Lead→Call 15%) | **E01-REQ-54 (OKR-2) — Booking conversion:** The system shall track lead_id → appointment_id linkage and compute conversion rate daily.                                 | Admin dashboard, weekly report            | Founder, weekly       |
| OKR-3 (Call→Paid 20%) | **E01-REQ-55 (OKR-3) — Proposal close rate:** The system shall track proposal_id → deposit_paid timestamp and compute close rate daily.                                 | Admin dashboard, weekly report            | Founder, weekly       |
| OKR-6 (Audit <4hrs)   | **E01-REQ-56 (OKR-6) — Audit latency:** The system shall record lead_created_at and report_ready_at for every lead; p50, p90, p99 latencies exposed via /admin/metrics. | Admin dashboard, daily alert if p90 >4hrs | Technical lead, daily |

**Events emitted (for analytics/BI):**

- `lead.captured` — {lead_id, source, county, category, timestamp}
- `lead.enriched` — {lead_id, gbp_matched, website_crawled, tech_stack_detected, duration_ms}
- `audit.generated` — {lead_id, pages_crawled, keywords_analyzed, competitors_compared, duration_ms, success}
- `report.delivered` — {lead_id, channel, timestamp}
- `email.sent` — {lead_id, sequence_day, template_id, opened, clicked}
- `appointment.booked` — {lead_id, appointment_type, scheduled_at, agent_id}
- `proposal.generated` — {lead_id, service_ids, total_price, deposit_amount}
- `proposal.signed` — {lead_id, proposal_id, signed_at, deposit_paid}
- `client.created` — {client_id, lead_id, service_ids, mrr, arr}
- `snapshot.generated` — {client_id, keyword, old_position, new_position, change, period}
- `card.shared` — {client_id, card_url, utm_source, referrer_domain}

## Seams

| Other Side                                    | What E01 Needs / Offers                                                                                           | Owner    | Unavailable Behavior                                                      |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------- |
| **Google Business Profile API**               | Needs: Business location, categories, reviews, photos, hours, service area. Offers: Enriched lead data.           | Google   | Use cached data (≤7 days); flag report with staleness notice (E01-REQ-40) |
| **SEO Data API (DataForSEO/Semrush/Ahrefs)**  | Needs: Keyword volumes, SERP positions, competitor rankings, backlink profiles. Offers: Audit engine data.        | Vendor   | Retry with backoff (E01-REQ-39); cache 24h; alert if stale >6h            |
| **Cal.com / Calendly**                        | Needs: Availability slots, booking confirmation, webhook on book/cancel. Offers: Scheduled appointments.          | Vendor   | Poll API every 10 min (E01-REQ-43); manual fallback for booking           |
| **Email Provider (Resend/SendGrid/Postmark)** | Needs: Transactional send, open/click tracking, bounce/webhook. Offers: Nurture sequence delivery.                | Vendor   | Queue locally; retry 3x; hard bounce pauses sequence (E01-REQ-42)         |
| **Stripe**                                    | Needs: Payment intent, deposit collection, webhook on success/failure. Offers: Revenue, client conversion signal. | Stripe   | Hold proposal 48h (E01-REQ-44); manual payment link fallback              |
| **E02 (Client Portal / Service Delivery)**    | Needs: Client record, service details, contract. Offers: Lead→Client conversion, proposal data.                   | E02 team | MVP: PDF email + Cal.com link; E02 portal replaces at v1                  |
| **E03 (White-label / Multi-county)**          | Needs: Tenant config, county list, branding. Offers: Lead ownership isolation (INV-2).                            | E03 team | E01 single-tenant; tenancy fields nullable, enforced at app layer         |

**Sequence (Lead → Audit → Report → Nurture → Book):**

```mermaid
sequenceDiagram
    participant User
    participant Widget as Rankings Widget
    participant LeadAPI as Lead Capture
    participant Enrich as Enrichment
    participant Audit as Audit Engine
    participant Email as Email Provider
    participant Cal as Cal.com
    User->>Widget: Search "HVAC County"
    Widget-->>User: Position 14/47 + CTA
    User->>LeadAPI: Submit form
    LeadAPI->>Enrich: Queue GBP + website + tech
    LeadAPI->>Audit: Queue audit generation
    LeadAPI-->>User: "Audit started" + Email #1
    Enrich-->>Audit: Enriched data
    Audit->>Audit: Crawl + analyze
    Audit-->>LeadAPI: Report ready
    LeadAPI->>Email: Send report + Day 0
    Email-->>User: Report PDF + portal link
    loop Nurture Sequence
        Email->>User: Day 2 (quick wins)
        Email->>User: Day 5 (book call CTA)
        User->>Cal: Book 15-min call
        Cal-->>LeadAPI: Booking webhook
    end
    LeadAPI->>Email: Confirmation + calendar
```

## Product specifics

_No AI model decisions, consumer branding, developer adoption, or embedded/hardware specifics for this epic. The rankings widget is a consumer-facing branded product — tone and IA covered in Journeys (mobile-first, sub-2s, no-JS core)._

## Changes to the parent

**None.** This epic aligns with the parent PRD's scope, OKR targets, invariants, and epic map. No shared nouns, invariants, OKRs, sibling epic entries, or architectural decisions (AD-n) are changed by this epic's detailed requirements.

## Chunky story slice map

| Story                                       | Outcome                                                                                        | Journeys Delivered               | REQs Covered                                                                                           |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------ |
| **S1: Rankings Widget & Lead Capture**      | Public widget loads <2s, returns county rankings, captures validated leads with GBP pre-fill   | E01-UJ-1                         | E01-REQ-01 to E01-REQ-10, E01-REQ-47, E01-REQ-48, E01-REQ-53 (OKR-1)                                   |
| **S2: Enrichment Pipeline**                 | GBP data, website meta, tech stack fetched and attached to lead within 2 min of capture        | E01-UJ-1 (end), E01-UJ-2 (start) | E01-REQ-08, E01-REQ-09, E01-REQ-11, E01-REQ-40                                                         |
| **S3: Automated Audit Engine**              | Crawls site, analyzes technical/on-page/local/competitive, produces structured findings <4 hrs | E01-UJ-2                         | E01-REQ-12, E01-REQ-13, E01-REQ-14, E01-REQ-18, E01-REQ-39, E01-REQ-41, E01-REQ-49, E01-REQ-56 (OKR-6) |
| **S4: Audit Report Generation & Delivery**  | 12-page PDF + email delivery with portal link, exact section structure                         | E01-UJ-2                         | E01-REQ-15, E01-REQ-16, E01-REQ-17, E01-REQ-49                                                         |
| **S5: Nurture Sequence (Days 0-14)**        | 5-email sequence with dynamic content from audit, opt-out compliant, Cal.com CTA               | E01-UJ-3                         | E01-REQ-19 to E01-REQ-27, E01-REQ-42, E01-REQ-46, E01-REQ-50                                           |
| **S6: Scheduling Integration**              | Embedded Cal.com with timezone detection, booking confirmation, agent notification             | E01-UJ-3, E01-UJ-4               | E01-REQ-21, E01-REQ-22, E01-REQ-23, E01-REQ-43                                                         |
| **S7: Service Catalog & Proposals**         | 4 services defined, proposal generator with e-sign, deposit collection via Stripe              | E01-UJ-4                         | E01-REQ-28 to E01-REQ-33, E01-REQ-44, E01-REQ-51                                                       |
| **S8: Monthly Snapshots & Shareable Cards** | Monthly ranking snapshot → branded PNG card + public URL with UTM, emailed to client           | E01-UJ-5                         | E01-REQ-34 to E01-REQ-38, E01-REQ-52                                                                   |
| **S9: Admin Dashboard & Metrics**           | Lead list, status, pipeline value, OKR metrics (leads, conversion, latency), alerts            | All (observability)              | E01-REQ-53 to E01-REQ-56, E01-REQ-45                                                                   |

### 100% REQ Coverage Matrix

| REQ ID     | Story  | OKR Tag | INV Tag |
| ---------- | ------ | ------- | ------- |
| E01-REQ-01 | S1     | —       | —       |
| E01-REQ-02 | S1     | —       | —       |
| E01-REQ-03 | S1     | —       | —       |
| E01-REQ-04 | S1     | —       | —       |
| E01-REQ-05 | S1     | —       | INV-2   |
| E01-REQ-06 | S1     | —       | —       |
| E01-REQ-07 | S1     | —       | —       |
| E01-REQ-08 | S2     | —       | —       |
| E01-REQ-09 | S2     | —       | —       |
| E01-REQ-10 | S2     | —       | —       |
| E01-REQ-11 | S2     | —       | —       |
| E01-REQ-12 | S3     | —       | —       |
| E01-REQ-13 | S3     | —       | —       |
| E01-REQ-14 | S3     | OKR-6   | —       |
| E01-REQ-15 | S4     | —       | —       |
| E01-REQ-16 | S4     | —       | —       |
| E01-REQ-17 | S4     | —       | —       |
| E01-REQ-18 | S3     | —       | —       |
| E01-REQ-19 | S5     | —       | —       |
| E01-REQ-20 | S5     | —       | —       |
| E01-REQ-21 | S5     | —       | —       |
| E01-REQ-22 | S6     | —       | —       |
| E01-REQ-23 | S6     | —       | —       |
| E01-REQ-24 | S7     | —       | —       |
| E01-REQ-25 | S7     | —       | —       |
| E01-REQ-26 | S5     | —       | —       |
| E01-REQ-27 | S5     | —       | INV-4   |
| E01-REQ-28 | S7     | —       | —       |
| E01-REQ-29 | S7     | —       | —       |
| E01-REQ-30 | S7     | —       | INV-5   |
| E01-REQ-31 | S7     | —       | —       |
| E01-REQ-32 | S7     | —       | INV-2   |
| E01-REQ-33 | S7     | —       | —       |
| E01-REQ-34 | S8     | —       | —       |
| E01-REQ-35 | S8     | —       | INV-6   |
| E01-REQ-36 | S8     | —       | INV-6   |
| E01-REQ-37 | S8     | —       | —       |
| E01-REQ-38 | S8     | —       | —       |
| E01-REQ-39 | S3     | —       | —       |
| E01-REQ-40 | S2     | —       | —       |
| E01-REQ-41 | S3     | —       | —       |
| E01-REQ-42 | S5     | —       | —       |
| E01-REQ-43 | S6     | —       | —       |
| E01-REQ-44 | S7     | —       | —       |
| E01-REQ-45 | S9     | —       | —       |
| E01-REQ-46 | S5     | —       | INV-4   |
| E01-REQ-47 | S1     | —       | INV-1   |
| E01-REQ-48 | S1     | —       | INV-2   |
| E01-REQ-49 | S3, S4 | —       | INV-3   |
| E01-REQ-50 | S5     | —       | INV-4   |
| E01-REQ-51 | S7     | —       | INV-5   |
| E01-REQ-52 | S8     | —       | INV-6   |
| E01-REQ-53 | S9     | OKR-1   | —       |
| E01-REQ-54 | S9     | OKR-2   | —       |
| E01-REQ-55 | S9     | OKR-3   | —       |
| E01-REQ-56 | S9     | OKR-6   | —       |

**Coverage: 56/56 REQs mapped. All 4 OKR measurement REQs covered. All 6 binding INVs traced to implementing REQs.**

## Open questions

| ID                  | Question                                                                     | Owner          | Needed By | Blocks                             |
| ------------------- | ---------------------------------------------------------------------------- | -------------- | --------- | ---------------------------------- |
| E01-OQ-1            | Which SEO data API vendor (DataForSEO vs Semrush vs Ahrefs vs custom crawl)? | Technical lead | S3 start  | E01-REQ-12, E01-REQ-13, E01-REQ-39 |
| E01-OQ-2            | Email provider: Resend vs SendGrid vs Postmark?                              | Technical lead | S5 start  | E01-REQ-06, E01-REQ-19, E01-REQ-42 |
| E01-OQ-3            | Scheduling: Cal.com (self-hosted) vs Calendly (SaaS)?                        | Founder        | S6 start  | E01-REQ-22, E01-REQ-23, E01-REQ-43 |
| E01-OQ-4            | E-sign: DocuSign vs HelloSign vs PDF-reply for MVP?                          | Founder        | S7 start  | E01-REQ-29                         |
| E01-OQ-5            | Stripe: credit card only or add ACH for deposits?                            | Founder        | S7 start  | E01-REQ-31, E01-REQ-44             |
| E01-OQ-6            | Admin dashboard: build custom vs use Retool/Plane/Linear?                    | Technical lead | S9 start  | E01-REQ-53 to E01-REQ-56           |
| E01-OQ-7            | County boundary source: GBP address only or also website schema/serviceArea? | Technical lead | S1 start  | E01-REQ-47                         |
| E01-OQ-8 (for E02)  | Client portal auth: magic-link only or add password option?                  | Founder        | E02 start | E01-REQ-25 (proposal delivery)     |
| E01-OQ-9 (for E02)  | Contractor work order tool: build vs Linear vs Plane?                        | Founder        | E02 start | E01-REQ-33 (onboarding kickoff)    |
| E01-OQ-10 (for E03) | White-label pricing: rev-share % vs flat fee vs per-lead?                    | Founder        | E03 start | —                                  |

---

_This Epic PRD is ready for story slicing. Next step: create story tickets for S1–S9 with Sofia (bmad-agent-po) or hand off to bmad-build-auto for implementation._
