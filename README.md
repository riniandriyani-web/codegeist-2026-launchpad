# ScopeGuard AI — Autonomous Scope Sentinel & AI Token Governance

> **Atlassian Codegeist 2026 Submission** | Built on Atlassian Forge, Jira Cloud, Confluence Cloud & Atlassian Rovo Intelligence.

ScopeGuard AI is an automated scope governance and financial firewall for B2B software delivery consultancies. It monitors Jira ticket threads and sprint commitments in real time, detecting out-of-scope requests and unbudgeted AI compute token explosions before developer sprint velocity and agency margins bleed.

---

### 🚀 v2 Final Polish: Integrated Atlassian Rovo Agent (@ScopeGuard), Live Jira Issue Comment Audit Mode, and Cumulative Creep Buffer Meter

- **Atlassian Rovo Agent (`@ScopeGuard`)**: Context-aware AI side-drawer embedded inside Jira. Conducts 1-click contractual checks ("Check AI token burn risk", "Summarize unbilled scope", "Draft client CR email") with direct references to agreed SOW clauses.
- **Live Jira Issue Comment Audit Mode**: Seamlessly inspects live client and stakeholder discussions inside Jira ticket issue panels (e.g., `ERP-102`), identifying unbilled feature additions before work is scheduled into sprints.
- **Cumulative Creep Buffer Meter**: Real-time executive HUD tracking margin risk against contractual tolerance thresholds (e.g., 8% / 10% limit) and dual-cost developer hours vs. recurring LLM compute consumption.

---

## 💡 The Problem: The 2026 Scope & AI Token Bleed

1. **Informal Jira Comment Creep**: Clients casually drop scope expansion requests directly into ticket comments ("Can we also export bulk reports to Excel?"). Developers build them out of goodwill without formal SOW approval, causing a 15–25% margin loss.
2. **Unbudgeted AI Token Explosion**: Modern clients assume autonomous AI features and LLM operations cost nothing. Agencies end up paying recurring high-volume API token bills without contractually passing them on.
3. **Confluence SOW Disconnect**: Signed Statements of Work sit dormant in Confluence while daily Jira sprints drift away without automated contractual boundary checks.

---

## 🛠️ Core Product Modules

1. **Scope & AI Credit Analyzer**: Analyzes client comments and meeting notes against Confluence SOW deliverables (`D-01` to `D-06`). Generates structured finding cards categorized into *In-Scope*, *Out-of-Scope*, and *Needs Clarification*.
2. **Dual-Cost Change Proposal & Quote Builder**: Calculates blended developer labor ($150/hr) alongside recurring monthly AI compute costs. Exports 1-click client-ready PDF quotes and routes formal approvals to Jira Service Management (JSM).
3. **Project Baseline Vault & Confluence Sync**: Centralizes contractual baseline deliverables, allows live rate adjustments, and performs 1-click automated Confluence SOW version bumps (`v2.4` → `v2.5`).
4. **Margin & Audit Governance Ledger**: Real-time immutable record tracking protected agency margins ($16,650+), unbilled exposure, and synced Jira backlog tickets (`ERP-104`).

---

## 🔒 Enterprise Atlassian Forge Architecture

ScopeGuard AI is built strictly as a native **Atlassian Forge Cloud** application:
- **Zero Third-Party Database**: All project deliverables, rate cards, and audit logs are safely stored inside Atlassian Forge Hosted Encrypted Storage.
- **Least-Privilege Scopes**: Strictly limited to `read:jira-work`, `write:jira-work`, `read:confluence-space`, and `storage:app`.
- **Tenant Isolation**: SOW baseline contracts and agency financial rates are sandboxed per customer instance.

---

## 👥 Lead Builder
- **Rini Lim** — Delivery & Agile Engineering | Atlassian Codegeist 2026
