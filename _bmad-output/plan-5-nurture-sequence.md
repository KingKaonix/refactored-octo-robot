---
title: 'Nurture Sequence (Days 0-14)'
type: feature
ticket: '5'
created: '2026-12-08'
status: ready-for-dev
baseline_revision: 'HEAD'
route: full
route_source: auto
risk: medium
review: ''
review_source: auto
lenses_ran: []
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '_bmad-output/seo-leadgen-initiative/epic-leadgen-flywheel/epic-leadgen-flywheel.md'
  - '_bmad-output/seo-leadgen-initiative/initiative-seo-leadgen/initiative-seo-leadgen.md'
  - 'src/lib/email.ts'
  - 'src/lib/leads.ts'
  - 'src/lib/enrichment.ts'
  - 'src/app/api/leads/route.ts'
warnings: []
deferred: []
---

<intent-contract>

## Intent

**Traces:** E01-REQ-19, E01-REQ-20, E01-REQ-21, E01-REQ-22, E01-REQ-23, E01-REQ-26, E01-REQ-27, E01-REQ-42, E01-REQ-46, E01-REQ-50, INV-4

**Problem:** After a lead receives their audit report, they need a structured nurture sequence that educates them on the value of the service, provides actionable quick wins, and guides them toward booking a discovery call. The sequence must be opt-out compliant and stop within 5 minutes of unsubscribing.

**Approach:** Implement a 5-email nurture sequence triggered by audit report delivery (Day 0). Each email is scheduled at specific intervals (Day 0, 2, 5, 10, 14) with dynamic content from the audit findings. Emails include:
- Day 0: Audit scope recap + top 3 findings
- Day 2: 3 quick wins from audit + case study
- Day 5: "Book 15-min call" CTA with Cal.com embed
- Day 10: Detailed case study
- Day 14: Limited-offer framing
Opt-out link in every email stops sequence within 5 minutes. Hard bounces pause sequence.

## Boundaries & Constraints

**Always:** INV-4 (opt-out stops nurture within 5 min), INV-2 (lead ownership), INV-3 (report traceability)

**Never:** Send emails to opted-out leads, send "one last email" after opt-out, continue sequence after hard bounce

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| E01-REQ-19 | DAY_0_NURTURE | Audit completed, report delivered | Day 0 email sent within 30 min with audit scope recap + top 3 findings | Email queued; if provider down, retry 3x |
| E01-REQ-20 | DAY_2_NURTURE | 48 hours after Day 0 | Day 2 email with 3 quick wins + case study | Scheduled job; if lead opted out, skip |
| E01-REQ-21 | DAY_5_NURTURE | 5 days after Day 0 | Day 5 email with Cal.com CTA | Cal.com embed; if unavailable, link to booking page |
| E01-REQ-22 | DAY_10_NURTURE | 10 days after Day 0 | Day 10 email with detailed case study | Anonymized case study |
| E01-REQ-23 | DAY_14_NURTURE | 14 days after Day 0 | Day 14 email with limited-offer framing | Final email in sequence |
| E01-REQ-26 | OPT_OUT_COMPLIANCE | Lead clicks unsubscribe | All future emails cancelled within 5 min | DB update immediate; confirmation email sent |
| E01-REQ-27 | HARD_BOUNCE | Email bounces permanently | Sequence paused; lead status = "Email Invalid" | Admin notification |
| E01-REQ-42 | EMAIL_PROVIDER_DOWN | Email service unavailable | Queue locally; retry 3x with exponential backoff | Log for manual send after 3 failures |
| E01-REQ-46 | OPT_OUT_MID_SEQUENCE | Lead unsubscribes on Day 3 | Day 5, 10, 14 emails cancelled | Confirmation "You've been unsubscribed" |
| E01-REQ-50 | NO_RE_ENROLL | Opted-out lead | Never re-enrolled without explicit re-consent | Explicit opt-in required |

</intent-contract>

## Code Map

- `src/lib/email.ts` -- Add nurture email templates and scheduling logic
- `src/lib/leads.ts` -- Add opt-out handling, sequence tracking
- `src/lib/nurture.ts` -- NEW: Nurture sequence engine (scheduling, templates, opt-out)
- `src/app/api/nurture/optout/route.ts` -- NEW: Opt-out endpoint
- `src/app/api/nurture/schedule/route.ts` -- NEW: Schedule/check nurture jobs
- `src/app/api/leads/route.ts` -- EXISTING: Trigger nurture on report delivery
- `src/lib/email.ts` -- EXISTING: Email service (extend with nurture templates)

## Tasks & Acceptance

**Execution:**
- [ ] `src/lib/nurture.ts` -- Nurture engine with templates for all 5 days, scheduling, opt-out handling
- [ ] `src/lib/email.ts` -- Add sendNurtureDay0-4 functions with dynamic audit content
- [ ] `src/lib/leads.ts` -- Add optOutLead, getNurtureStatus, scheduleNurture functions
- [ ] `src/app/api/nurture/optout/route.ts` -- POST /api/nurture/optout for one-click unsubscribe
- [ ] `src/app/api/nurture/schedule/route.ts` -- GET/POST for scheduling nurture jobs
- [ ] `src/app/api/leads/route.ts` -- Trigger nurture sequence on report delivery (already done)
- [ ] `vitest` -- Unit tests for nurture templates, opt-out logic, scheduling
- [ ] `vitest` -- Integration test: lead → audit → report → nurture sequence

**Acceptance Criteria:**
- E01-REQ-19: WHEN audit report delivered, Day 0 email sent within 30 min with audit scope + top 3 findings
- E01-REQ-20: WHEN 48 hours elapsed, Day 2 email sent with 3 quick wins + case study
- E01-REQ-21: WHEN 5 days elapsed, Day 5 email sent with Cal.com CTA
- E01-REQ-22: WHEN 10 days elapsed, Day 10 email sent with detailed case study
- E01-REQ-23: WHEN 14 days elapsed, Day 14 email sent with limited-offer framing
- E01-REQ-26: WHEN opt-out clicked, sequence stops within 5 min, confirmation sent
- E01-REQ-27: WHEN hard bounce, sequence paused, lead marked "Email Invalid"
- E01-REQ-42: WHEN provider down, queue retries 3x with backoff
- E01-REQ-46: WHEN opt-out mid-sequence, remaining emails cancelled
- E01-REQ-50: WHEN opted out, never re-enrolled without explicit consent

## Implementation Notes

## Plan Change Log

## Review Triage Log

## Design Notes

**Nurture Sequence Timeline:**
- Day 0 (immediate): "Your SEO Audit Scope & What We Found" - audit scope recap, top 3 findings, report link
- Day 2 (+48h): "3 Quick Wins You Can Implement Today" - specific actions from audit, anonymized case study
- Day 5 (+5 days): "Book Your 15-Minute Report Walkthrough" - Cal.com embed, low-pressure CTA
- Day 10 (+10 days): "How [Similar Business] Improved 8 Spots in 90 Days" - detailed case study
- Day 14 (+14 days): "Last Chance: 2 Spots Left This Month" - limited-offer framing, final CTA

**Opt-out Mechanism:** Every email includes one-click unsubscribe link (`/api/nurture/optout?token=${leadId}`). Clicking updates lead status to OPTED_OUT, cancels all pending nurture jobs, sends confirmation email within 5 minutes.

**Scheduling:** Use a cron job or scheduled function that runs hourly, checks for leads due for next nurture email, sends if not opted out/bounced.

**Email Templates:** Extend existing email service in `src/lib/email.ts` with nurture-specific templates using dynamic audit data.

## Verification

**Commands:**
- `pnpm typecheck` -- expected: no TypeScript errors
- `pnpm lint` -- expected: no lint errors
- `pnpm test` -- expected: all unit tests pass
- `bun run build` -- expected: builds successfully

**Manual checks:**
- Create test lead → trigger audit → verify Day 0 email sent within 30 min
- Wait 48h (or mock time) → verify Day 2 email with quick wins
- Click opt-out link → verify sequence stops, confirmation received
- Hard bounce email → verify sequence pauses, lead marked invalid
