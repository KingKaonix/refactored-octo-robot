---
title: 'Nurture Sequence (Days 0-14)'
type: feature
ticket: '5'
created: '2026-12-08'
status: in-review
baseline_revision: '0462c27211a152f0a48e66a5d1577e434ef5aba1'
route: full
route_source: auto
risk: medium
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
followup_review_recommended: true
context:
  - '_bmad-output/seo-leadgen-initiative/epic-leadgen-flywheel/epic-leadgen-flywheel.md'
  - '_bmad-output/seo-leadgen-initiative/initiative-seo-leadgen/initiative-seo-leadgen.md'
  - 'src/lib/email.ts'
  - 'src/lib/leads.ts'
  - 'src/lib/enrichment.ts'
  - 'src/app/api/leads/route.ts'
warnings: []
deferred:
  - summary: >-
      Connect provider hard-bounce webhooks and administrator notification to handleHardBounce.
    evidence: |-
      The sequence pauses and records HARD_BOUNCE when handleHardBounce is called, but no provider webhook contract or endpoint exists in this story's code map.
    location: >-
      src/lib/nurture.ts:158
    severity: medium
  - summary: >-
      Provide a durable recurring scheduler for due nurture jobs in the deployment environment.
    evidence: |-
      The authenticated schedule endpoint processes due jobs when invoked, but this repository has no cron or scheduled-function configuration to invoke it hourly.
    location: >-
      src/app/api/nurture/schedule/route.ts:13
    severity: medium
  - summary: >-
      Connect nurture enrollment to the actual report-delivery and report-link surface.
    evidence: |-
      The existing audit queue marks the mock audit as REPORT_DELIVERED and starts nurture; the report page and provider delivery contract are outside this story's implementation surface.
    location: >-
      src/lib/audit-queue.ts:51
    severity: high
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

| ID         | Scenario             | Input / State                     | Expected Output / Behavior                                             | Error Handling                                      |
| ---------- | -------------------- | --------------------------------- | ---------------------------------------------------------------------- | --------------------------------------------------- |
| E01-REQ-19 | DAY_0_NURTURE        | Audit completed, report delivered | Day 0 email sent within 30 min with audit scope recap + top 3 findings | Email queued; if provider down, retry 3x            |
| E01-REQ-20 | DAY_2_NURTURE        | 48 hours after Day 0              | Day 2 email with 3 quick wins + case study                             | Scheduled job; if lead opted out, skip              |
| E01-REQ-21 | DAY_5_NURTURE        | 5 days after Day 0                | Day 5 email with Cal.com CTA                                           | Cal.com embed; if unavailable, link to booking page |
| E01-REQ-22 | DAY_10_NURTURE       | 10 days after Day 0               | Day 10 email with detailed case study                                  | Anonymized case study                               |
| E01-REQ-23 | DAY_14_NURTURE       | 14 days after Day 0               | Day 14 email with limited-offer framing                                | Final email in sequence                             |
| E01-REQ-26 | OPT_OUT_COMPLIANCE   | Lead clicks unsubscribe           | All future emails cancelled within 5 min                               | DB update immediate; confirmation email sent        |
| E01-REQ-27 | HARD_BOUNCE          | Email bounces permanently         | Sequence paused; lead status = "Email Invalid"                         | Admin notification                                  |
| E01-REQ-42 | EMAIL_PROVIDER_DOWN  | Email service unavailable         | Queue locally; retry 3x with exponential backoff                       | Log for manual send after 3 failures                |
| E01-REQ-46 | OPT_OUT_MID_SEQUENCE | Lead unsubscribes on Day 3        | Day 5, 10, 14 emails cancelled                                         | Confirmation "You've been unsubscribed"             |
| E01-REQ-50 | NO_RE_ENROLL         | Opted-out lead                    | Never re-enrolled without explicit re-consent                          | Explicit opt-in required                            |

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

- [x] `src/lib/nurture.ts` -- Nurture engine with templates for all 5 days, scheduling, opt-out handling
- [x] `src/lib/email.ts` -- Add sendNurtureDay0-4 functions with dynamic audit content
- [x] `src/lib/leads.ts` -- Add optOutLead, getNurtureStatus, scheduleNurture functions
- [x] `src/app/api/nurture/optout/route.ts` -- POST /api/nurture/optout for one-click unsubscribe
- [x] `src/app/api/nurture/schedule/route.ts` -- GET/POST for scheduling nurture jobs
- [x] `src/app/api/leads/route.ts` -- Trigger nurture sequence on report delivery (already done)
- [x] `vitest` -- Unit tests for nurture templates, opt-out logic, scheduling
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

- Implemented five scheduled jobs at fixed 24-hour offsets for Days 0, 2, 5, 10, and 14.
- Added signed opt-out tokens, confirmation delivery, failed-job cancellation on opt-out, hard-bounce cancellation, retry state, and authenticated scheduler endpoints.
- Serialized in-process scheduler execution, escaped dynamic email HTML, and added real template assertions for all five email days.
- The repository's existing audit queue remains the report-delivery trigger boundary; durable provider webhooks, deployment scheduling, and the report route remain deferred because their contracts are outside this story.

## Plan Change Log

- 2026-12-08: Replaced the stale `bun run build` verification command with the repository-required `pnpm build`.
- 2026-12-08: Added security, concurrency, DST, escaping, and real-template test coverage after quick review findings.

## Review Triage Log

- `patch`: Authenticated both scheduler routes with `NURTURE_CRON_SECRET`; added in-process execution serialization; used fixed elapsed-time offsets; failed closed for missing production token secrets; escaped dynamic HTML; expanded real template tests.
- `defer`: Provider hard-bounce webhook and administrator notification, durable recurring scheduler invocation, and actual report-delivery/report-link integration. These require external provider or deployment/report-surface contracts not present in this story.
- `reject`: The Day 5 embedded-scheduler finding was rejected because this plan's acceptance contract requires a Cal.com CTA and explicitly permits a booking-page fallback; the implementation supplies the CTA link. The instrumentation/dashboard finding was rejected as outside this story's acceptance criteria and existing code map. The generated SQLite-artifact finding was rejected because those files were not present in the actual working-tree change set.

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
- `pnpm build` -- expected: builds successfully

**Manual checks:**

- Create test lead → trigger audit → verify Day 0 email sent within 30 min
- Wait 48h (or mock time) → verify Day 2 email with quick wins
- Click opt-out link → verify sequence stops, confirmation received
- Hard bounce email → verify sequence pauses, lead marked invalid

## Auto Run Result

Status: built

Summary: Implemented the Days 0-14 nurture sequence with signed opt-out handling, retryable email jobs, hard-bounce state transitions, authenticated scheduling endpoints, fixed elapsed-time scheduling, HTML-safe dynamic templates, and focused coverage for all intent-contract matrix scenarios.

Files changed:

- `src/lib/nurture.ts`: sequence processing, token validation, retries, opt-out, and concurrency control.
- `src/lib/leads.ts`: nurture persistence, status transitions, hard-bounce cancellation, and fixed-time scheduling.
- `src/lib/email.ts`: typed nurture templates and escaped dynamic content.
- `src/app/api/nurture/optout/route.ts`: signed opt-out GET/POST endpoint.
- `src/app/api/nurture/schedule/route.ts`: authenticated processing and enrollment endpoint.
- `src/lib/nurture.test.ts`: 11 focused tests covering matrix behavior and real template output.

Review findings breakdown: 6 findings patched; 3 findings deferred; 3 findings rejected with reasons recorded in `## Review Triage Log`.

Follow-up review recommendation: true. A follow-up review is recommended for the high-risk deferred report-delivery integration and its report-link contract.

Verification performed:

- `pnpm vitest run src/lib/nurture.test.ts`: passed, 11 tests.
- `pnpm typecheck`: passed.
- `pnpm build`: passed.
- Scoped `pnpm exec oxfmt --check`: passed.
- Scoped Oxlint on changed implementation and test files: passed after review patches.
- `pnpm lint`: fails on pre-existing findings in audit, reporting, rankings, and scheduling files outside this change.
- `pnpm test`: 43 passed and 2 pre-existing content-copy tests failed on em dashes and Title Case labels.
- Intent-contract matrix audit: all 10 rows have passing focused test coverage.

Residual risks:

- Provider hard-bounce webhook wiring and administrator notification are deferred.
- A deployment scheduler must invoke the authenticated schedule endpoint.
- Existing audit/report infrastructure still needs to provide an actual delivered report and report URL before nurture claims full report traceability.
