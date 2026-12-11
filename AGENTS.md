# AGENTS.md

<!-- bmad:context -->
<!-- Verified 2026-12-08 against d90fc49f7c8546997808b735a96de17137d1159. Managed by bmad-project-context; edits inside this block are replaced on refresh. Keep anything you want preserved outside the markers. -->

## Kaosnet

Kaosnet is a Next.js 16 App Router application for a county-focused SEO lead-generation platform. Detailed coding constraints, architecture, conventions, testing rules, and completion checks live in `CLAUDE.md`; read it before writing code.

## Where things are

- Product initiative and invariants: `_bmad-output/seo-leadgen-initiative/initiative-seo-leadgen/initiative-seo-leadgen.md`
- Lead-Gen Flywheel epic: `_bmad-output/seo-leadgen-initiative/epic-leadgen-flywheel/epic-leadgen-flywheel.md`
- Story plans and ticket state: `_bmad-output/seo-leadgen-initiative/epic-leadgen-flywheel/tickets/`
- Application routes and pages: `src/app/`
- Shared UI: `src/components/`
- Typed content and site configuration: `src/content/` and `src/config/`
- Business logic and integrations: `src/lib/`
- Database schema: `prisma/schema.prisma`
- Browser checks: `e2e/`

## Running and verifying

- Use pnpm, not npm or yarn; required Node and pnpm versions and all validation commands are defined in `CLAUDE.md`.
- Read the relevant bundled Next.js 16 documentation in `node_modules/next/dist/docs/` before changing Next.js code.
- Run the repository checks in `CLAUDE.md` before declaring a change complete.

<!-- /bmad:context -->

All guidance for agents working in this repository is in [CLAUDE.md](CLAUDE.md): conventions, patterns, constraints and architecture. Read it before writing code.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
