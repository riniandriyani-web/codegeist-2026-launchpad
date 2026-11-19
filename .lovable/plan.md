# ScopeGuard AI UI Prototype

Create a polished, responsive Atlassian-oriented prototype for the Codegeist 2026 brief, using sample project data and local UI state only.

## Views
- Workspace & Scope Analyzer as the default screen: project/budget/health header, editable meeting notes with sample scenarios, a clearly labeled simulated AI audit, summary metrics, and actionable scope findings.
- Change Request proposal view with itemized hours, rate, timeline impact, and working copy/export actions.
- Project baseline vault showing deliverables, hourly rate, and scope boundaries.
- Executive margin view with historical audits, outcomes, and protected value.

## Experience
- Use clear navigation, responsive layouts, semantic status labels, and consistent Atlassian-inspired styling.
- Make tab and action states usable with local mock data; do not connect an AI service, Jira/Confluence, backend, or persistence. This leaves credit-consuming integrations for later and avoids spending credits on manual GitHub work.
- Add route-specific metadata, verify the first-screen flow and responsive layout, run relevant tests, and check the preview build.

## Technical details
- Implement the requested interface in the existing TanStack Start index route with focused components and existing UI primitives.
- Use semantic design tokens in `src/styles.css`; keep all audit, proposal, and action interactions as front-end prototype behavior.
