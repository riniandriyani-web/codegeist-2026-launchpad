import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Activity, ArrowDownRight, ArrowRight, ArrowUpRight, BadgeCheck, Banknote,
  Bell, BookOpen, BriefcaseBusiness, Check, CheckCheck, ChevronDown, CircleHelp,
  Clock3, Copy, Download, FileCheck2, FileClock, FilePlus2, FileText, Gauge, History,
  LayoutDashboard, ListChecks, Menu, MoreHorizontal, Plus, Printer, RotateCcw, ScanSearch, Search,
  Send, Settings2, ShieldAlert, ShieldCheck, Sparkles, Trash2, TrendingUp, Users, X, Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ScopeGuard AI — Scope, Margin & Credit Control" },
      { name: "description", content: "Protect project margins and AI credit budgets for Codegeist 2026." },
      { property: "og:title", content: "ScopeGuard AI — Scope & Margin Control" },
      { property: "og:description", content: "AI-powered scope governance for Atlassian Jira & enterprise teams." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ScopeGuardApp,
});

type View = "analyzer" | "proposal" | "baseline" | "audit";
type FindingStatus = "IN-SCOPE" | "OUT-OF-SCOPE" | "NEEDS CLARIFICATION";
type PriorityLevel = "P1 - Critical" | "P2 - Clarify" | "P3 - Standard";

interface Finding {
  id: number;
  title: string;
  category: string;
  status: FindingStatus;
  hours: number;
  creditCost: number; // Estimasi kredit AI / token impact
  priority: PriorityLevel;
  rationale: string;
  jiraKey?: string;
}

interface Deliverable {
  id: string;
  name: string;
  details: string;
}

interface AuditRecord {
  id: string;
  date: string;
  title: string;
  ref: string;
  status: "Approved CR" | "Added to sprint" | "Rejected";
  amount: string;
  owner: string;
}

const defaultDeliverables: Deliverable[] = [
  { id: "D-01", name: "ERP core configuration", details: "Finance, procurement, and inventory core modules" },
  { id: "D-02", name: "Data migration", details: "Up to 3 source systems · 2 historical years only" },
  { id: "D-03", name: "Standard reporting suite", details: "12 pre-defined operational reports (PDF/HTML)" },
  { id: "D-04", name: "Role-based access control", details: "4 role types · subsidiary-level permissions" },
  { id: "D-05", name: "Integration layer", details: "2 agreed vendor API connections" },
  { id: "D-06", name: "Admin enablement", details: "2 training sessions · handover documentation" },
];

const sampleScenarios: Record<string, string> = {
  urgent: "Following our steering meeting, we'd like to add a one-click bulk export for all subsidiary reports. Please include Excel and CSV formats, plus a new custom field for regional tax identifiers. Ideally, this can ship in the current sprint alongside the agreed ERP rollout without expanding budget.",
  api: "Can your team update the integration to support our new vendor third-party API? The documentation is still being finalized, but the change should be backward compatible. We'd like this included in the original delivery timeline.",
  meeting: "Client asked for a new approvals dashboard for department heads. They also requested role-based access for regional managers and want to confirm whether scheduled report delivery is part of the original agreement.",
  credit: "Hackathon Brief Update: We need to integrate an LLM pipeline to automatically generate executive summaries from Jira issues. Requires high-frequency prompt iterations and batch processing across 500 issues per sprint."
};

const navItems: { id: View; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "analyzer", label: "Scope analyzer", icon: ScanSearch },
  { id: "proposal", label: "Change proposals", icon: FilePlus2 },
  { id: "baseline", label: "Project baseline", icon: BookOpen },
  { id: "audit", label: "Margin & audit log", icon: History },
];

function ScopeGuardApp() {
  const [view, setView] = useState<View>("analyzer");
  const [notes, setNotes] = useState(sampleScenarios.urgent);
  const [hourlyRate, setHourlyRate] = useState<number>(150);
  const [deliverables, setDeliverables] = useState<Deliverable[]>(defaultDeliverables);
  const [jiraCounter, setJiraCounter] = useState<number>(104);
  const [toast, setToast] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Proposal State
  const [activeProposal, setActiveProposal] = useState<{
    id: string;
    title: string;
    hours: number;
    creditCost: number;
    rationale: string;
  }>({
    id: "CR-0284",
    title: "ERP Bulk Export & Tax Mapping Extension",
    hours: 44,
    creditCost: 1.85,
    rationale: "Unplanned bulk export and tax identifier additions outside the SOW v2.4 baseline.",
  });

  // Audit Logs State
  const [auditLogs, setAuditLogs] = useState<AuditRecord[]>([
    { id: "1", date: "Oct 24, 2026", title: "Bulk report export", ref: "CR-0284", status: "Approved CR", amount: "+$4,800", owner: "RL" },
    { id: "2", date: "Oct 22, 2026", title: "Subsidiary access rules", ref: "ERP-102", status: "Added to sprint", amount: "$0", owner: "JM" },
    { id: "3", date: "Oct 18, 2026", title: "Historical data extension", ref: "CR-0276", status: "Approved CR", amount: "+$8,250", owner: "RL" },
    { id: "4", date: "Oct 15, 2026", title: "Custom invoice branding", ref: "ERP-099", status: "Rejected", amount: "$0", owner: "AK" },
    { id: "5", date: "Oct 11, 2026", title: "Vendor API expansion", ref: "CR-0263", status: "Approved CR", amount: "+$3,600", owner: "JM" },
  ]);

  // Dynamic Findings State
  const [findings, setFindings] = useState<Finding[]>([
    {
      id: 1,
      title: "Bulk report export (Excel & CSV)",
      category: "Reporting · Feature request",
      status: "OUT-OF-SCOPE",
      hours: 32,
      creditCost: 1.25,
      priority: "P1 - Critical",
      rationale: "SOW Deliverable D-03 only covers standard on-screen viewing. Bulk batch export drains compute & budget.",
    },
    {
      id: 2,
      title: "Regional tax identifier schema",
      category: "Data model · Custom field",
      status: "NEEDS CLARIFICATION",
      hours: 12,
      creditCost: 0.45,
      priority: "P2 - Clarify",
      rationale: "Custom fields affect data mapping. Confirm with client if source ERP systems supply these fields.",
    },
    {
      id: 3,
      title: "Subsidiary role permissions",
      category: "Access control · Configuration",
      status: "IN-SCOPE",
      hours: 6,
      creditCost: 0.15,
      priority: "P3 - Standard",
      rationale: "Approved in baseline deliverable D-04 (Role-based access control). Allocatable to current sprint.",
    },
  ]);

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 3000);
  };

  // Rule-based Scope & Credit Assessment Engine
  const analyzeInput = (text: string) => {
    const lower = text.toLowerCase();
    const results: Finding[] = [];
    let nextId = 1;

    if (lower.includes("export") || lower.includes("bulk") || lower.includes("report") || lower.includes("dashboard")) {
      results.push({
        id: nextId++,
        title: lower.includes("export") ? "Bulk Data & Subsidiary Export Engine" : "Custom Analytics Dashboard",
        category: "Reporting · Scope Addition",
        status: "OUT-OF-SCOPE",
        hours: 28,
        creditCost: 1.15,
        priority: "P1 - Critical",
        rationale: "Deliverable D-03 explicitly caps reports to 12 pre-defined formats. New exports exceed baseline boundaries.",
      });
    }

    if (lower.includes("api") || lower.includes("vendor") || lower.includes("third-party") || lower.includes("connector")) {
      results.push({
        id: nextId++,
        title: "Third-party Vendor API Integration",
        category: "Architecture · Integration Layer",
        status: "OUT-OF-SCOPE",
        hours: 24,
        creditCost: 0.95,
        priority: "P1 - Critical",
        rationale: "Deliverable D-05 restricts integration to 2 named partners. Additional APIs require an approved Change Order.",
      });
    }

    if (lower.includes("llm") || lower.includes("ai") || lower.includes("prompt") || lower.includes("batch") || lower.includes("credit")) {
      results.push({
        id: nextId++,
        title: "Automated LLM Batch Processing Pipeline",
        category: "AI Gateway · Token Budget Impact",
        status: "OUT-OF-SCOPE",
        hours: 36,
        creditCost: 2.40,
        priority: "P1 - Critical",
        rationale: "High AI Gateway token load detected. Will deplete daily credit quota by >60% unless rate-limited.",
      });
    }

    if (lower.includes("tax") || lower.includes("field") || lower.includes("mapping") || lower.includes("deadline") || lower.includes("confirm")) {
      results.push({
        id: nextId++,
        title: "Data Field & Entity Schema Clarification",
        category: "Data Architecture · Validation",
        status: "NEEDS CLARIFICATION",
        hours: 10,
        creditCost: 0.35,
        priority: "P2 - Clarify",
        rationale: "Schema adjustments may trigger secondary data migration risks. Architectural sign-off required.",
      });
    }

    if (results.length === 0 || lower.includes("sprint") || lower.includes("access") || lower.includes("permission") || lower.includes("config")) {
      results.push({
        id: nextId++,
        title: "Core Access & Permissions Alignment",
        category: "RBAC · Standard Delivery",
        status: "IN-SCOPE",
        hours: 8,
        creditCost: 0.20,
        priority: "P3 - Standard",
        rationale: "Maps directly to deliverable D-04. Safe to execute in current sprint backlog without budget overrun.",
      });
    }

    setFindings(results);
    notify(`AI Analysis completed: ${results.length} scope items evaluated against baseline`);
  };

  // Action: Approve to Jira Backlog
  const handleApproveToJira = (finding: Finding) => {
    const generatedTicket = `ERP-${jiraCounter}`;
    setJiraCounter((prev) => prev + 1);

    setFindings((prev) =>
      prev.map((f) => (f.id === finding.id ? { ...f, status: "IN-SCOPE", jiraKey: generatedTicket } : f))
    );

    const newLog: AuditRecord = {
      id: String(Date.now()),
      date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      title: finding.title,
      ref: generatedTicket,
      status: "Added to sprint",
      amount: "$0",
      owner: "RL",
    };
    setAuditLogs((prev) => [newLog, ...prev]);
    notify(`Approved to Jira Backlog as ${generatedTicket}`);
  };

  // Action: Generate Paid Change Request from Finding
  const handleGenerateCR = (finding: Finding) => {
    const crId = `CR-0${Math.floor(100 + Math.random() * 900)}`;
    setActiveProposal({
      id: crId,
      title: finding.title,
      hours: finding.hours,
      creditCost: finding.creditCost,
      rationale: finding.rationale,
    });
    setView("proposal");
    notify(`Drafted Change Request ${crId} from finding`);
  };

  // Action: Authorize Change Order
  const handleAuthorizeCR = () => {
    const amountStr = `+$${(activeProposal.hours * hourlyRate).toLocaleString()}`;
    const newRecord: AuditRecord = {
      id: String(Date.now()),
      date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      title: activeProposal.title,
      ref: activeProposal.id,
      status: "Approved CR",
      amount: amountStr,
      owner: "RL",
    };
    setAuditLogs((prev) => [newRecord, ...prev]);
    notify(`Authorized ${activeProposal.id} (${amountStr}) added to Audit Log`);
    setView("audit");
  };

  // Export PDF for Codegeist 2026 Judges
  const exportPDFForJudges = (type: "proposal" | "baseline") => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      notify("Please allow popups to export the PDF");
      return;
    }

    const title = type === "proposal"
      ? `ScopeGuard_AI_Change_Proposal_${activeProposal.id}_Codegeist2026`
      : "ScopeGuard_AI_Project_Baseline_SOW_Codegeist2026";

    const contentHtml = type === "proposal" ? `
      <div class="header">
        <h1>SCOPEGUARD AI · CHANGE ORDER PROPOSAL</h1>
        <p class="sub">Atlassian Codegeist 2026 Submission Document · Reference: ${activeProposal.id}</p>
      </div>
      <div class="meta-box">
        <p><strong>Project:</strong> Q4 Enterprise ERP Rollout</p>
        <p><strong>Client:</strong> Acme Corporation</p>
        <p><strong>Prepared By:</strong> Rini Lim (Delivery Lead)</p>
        <p><strong>Date:</strong> ${new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>
      </div>
      <div class="section">
        <h2>Executive Summary</h2>
        <p>${activeProposal.rationale}</p>
      </div>
      <table class="data-table">
        <thead>
          <tr>
            <th>Requested Change / Deliverable</th>
            <th>Effort (Hours)</th>
            <th>AI Compute Impact</th>
            <th>Rate</th>
            <th>Total Cost</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>${activeProposal.title}</strong><br><small>Out-of-scope addition evaluated via ScopeGuard AI Heuristic & Gateway</small></td>
            <td>${activeProposal.hours} hrs</td>
            <td>~${activeProposal.creditCost} credits</td>
            <td>$${hourlyRate}/hr</td>
            <td><strong>$${(activeProposal.hours * hourlyRate).toLocaleString()}</strong></td>
          </tr>
        </tbody>
      </table>
      <div class="totals-box">
        <p><strong>Total Added Cost:</strong> $${(activeProposal.hours * hourlyRate).toLocaleString()}</p>
        <p><strong>Timeline Impact:</strong> +1 Sprint (2 weeks)</p>
        <p><strong>Status:</strong> Client Review Required Before Jira Backlog Injection</p>
      </div>
      <div class="signature-box">
        <div class="sig"><span>Client Authorized Signature</span></div>
        <div class="sig"><span>Delivery Lead Signature</span></div>
      </div>
    ` : `
      <div class="header">
        <h1>SCOPEGUARD AI · PROJECT BASELINE VAULT</h1>
        <p class="sub">Atlassian Codegeist 2026 Governance Audit Baseline · SOW v2.4</p>
      </div>
      <div class="meta-box">
        <p><strong>Project:</strong> Q4 Enterprise ERP Rollout</p>
        <p><strong>Baseline Hourly Rate:</strong> $${hourlyRate}/hour</p>
        <p><strong>Total Approved Deliverables:</strong> ${deliverables.length} Deliverables</p>
        <p><strong>Governance Policy:</strong> Strict Out-of-Scope Change Control Enabled</p>
      </div>
      <div class="section">
        <h2>Approved Deliverables in Scope</h2>
        <table class="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Deliverable Name</th>
              <th>Scope Description</th>
            </tr>
          </thead>
          <tbody>
            ${deliverables.map((d) => `<tr><td><strong>${d.id}</strong></td><td>${d.name}</td><td>${d.details}</td></tr>`).join("")}
          </tbody>
        </table>
      </div>
      <div class="section">
        <h2>Audit Compliance Note for Codegeist Judges</h2>
        <p>ScopeGuard AI protects agency & enterprise margins by detecting unbudgeted creep early, preventing unbilled work, and tracking AI API credit consumption before sprint commitments.</p>
      </div>
    `;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${title}</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #172B4D; padding: 40px; margin: 0; line-height: 1.5; }
            .header { border-bottom: 3px solid #0052CC; padding-bottom: 12px; margin-bottom: 24px; }
            h1 { font-size: 20px; margin: 0 0 6px 0; color: #0052CC; letter-spacing: 0.5px; }
            .sub { font-size: 13px; color: #6B778C; margin: 0; }
            .meta-box { background: #F4F5F7; border-radius: 6px; padding: 16px; margin-bottom: 24px; display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 13px; }
            .section h2 { font-size: 15px; border-bottom: 1px solid #DFE1E6; padding-bottom: 6px; margin-top: 24px; color: #172B4D; }
            .data-table { width: 100%; border-collapse: collapse; margin-top: 14px; font-size: 13px; }
            .data-table th { background: #EBECF0; text-align: left; padding: 10px; font-weight: 600; border: 1px solid #DFE1E6; }
            .data-table td { padding: 10px; border: 1px solid #DFE1E6; vertical-align: top; }
            .totals-box { margin-top: 24px; background: #E6FCFF; border: 1px solid #B3F5FF; padding: 16px; border-radius: 6px; font-size: 14px; }
            .signature-box { margin-top: 48px; display: flex; justify-content: space-between; gap: 40px; }
            .sig { flex: 1; border-top: 1px solid #172B4D; padding-top: 8px; font-size: 12px; color: #6B778C; }
            @media print {
              body { padding: 20px; }
              @page { margin: 1.5cm; }
            }
          </style>
        </head>
        <body>
          ${contentHtml}
          <script>
            window.onload = function() {
              window.print();
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="app-frame min-h-screen bg-background text-foreground">
      {/* Sidebar */}
      <aside className={`sidebar-shell ${mobileNavOpen ? "sidebar-open" : ""}`}>
        <div className="brand-row">
          <div className="brand-mark"><ShieldCheck size={19} strokeWidth={2.2} /></div>
          <div><div className="brand-name">ScopeGuard<span> AI</span></div><div className="brand-caption">CODEGEIST 2026 EDITION</div></div>
          <Button size="icon" variant="ghost" className="sidebar-dismiss" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)}><X /></Button>
        </div>
        <div className="workspace-label">ATLASSIAN WORKSPACE</div>
        <button className="workspace-switch" onClick={() => notify("Active Workspace: Jira Q4 ERP Rollout")}>
          <span className="workspace-avatar">Q4</span>
          <span className="workspace-name"><strong>Q4 Enterprise ERP</strong><small>Atlassian Forge Integration</small></span>
          <ChevronDown size={15} />
        </button>
        <div className="nav-label">GOVERNANCE SUITE</div>
        <nav className="side-navigation" aria-label="Main navigation">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => { setView(id); setMobileNavOpen(false); }} className={`nav-item ${view === id ? "nav-item-active" : ""}`}>
              <Icon size={17} strokeWidth={1.8} /><span>{label}</span>
              {id === "proposal" && <span className="nav-count">1</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-baseline">
            <div className="sidebar-baseline-top"><span>AI CREDIT BUDGET</span><span>38% Used</span></div>
            <div className="budget-track"><span style={{ width: "38%" }} /></div>
            <div className="sidebar-baseline-bottom"><span>1.29 / 3.81 credits</span><span>Daily Pool</span></div>
          </div>
          <div className="profile-row">
            <div className="profile-avatar">RL</div>
            <div className="profile-name"><strong>Rini Lim</strong><small>Participant · Codegeist</small></div>
            <MoreHorizontal size={18} />
          </div>
        </div>
      </aside>

      {mobileNavOpen && <button className="mobile-scrim" aria-label="Close menu" onClick={() => setMobileNavOpen(false)} />}

      {/* Main Container */}
      <main className="main-shell">
        <header className="topbar">
          <div className="topbar-left">
            <Button size="icon" variant="ghost" className="mobile-menu" aria-label="Open navigation" onClick={() => setMobileNavOpen(true)}><Menu /></Button>
            <span className="breadcrumb-muted">Codegeist 2026</span><span className="breadcrumb-divider">/</span>
            <span className="breadcrumb-current">ScopeGuard AI Dashboard</span>
          </div>
          <div className="topbar-right">
            <div className="connection-pill"><span className="connection-dot" /> Jira Connected</div>
            <Button size="icon" variant="ghost" onClick={() => notify("AI Gateway & Heuristics Online")}><Bell size={18} /></Button>
            <div className="topbar-avatar">RL</div>
          </div>
        </header>

        <div className="page-content">
          <div className="page-heading">
            <div className="page-title-group">
              <div className="eyebrow"><span className="eyebrow-line" /> ATLASSIAN JIRA & SCOPE GOVERNANCE</div>
              <h1>
                {view === "analyzer" && "Scope & Credit Impact Analyzer"}
                {view === "proposal" && "Client Change Proposals & Quotes"}
                {view === "baseline" && "Project Baseline Vault (SOW)"}
                {view === "audit" && "Executive Margin & Audit Log"}
              </h1>
              <p>
                {view === "analyzer" && "Assess incoming requirements against your baseline, analyze AI credit impact, and protect margins."}
                {view === "proposal" && "Turn unbudgeted creep into official client-ready change orders with instant PDF export."}
                {view === "baseline" && "Manage approved deliverables, hourly rates, and scope boundaries for automated audits."}
                {view === "audit" && "Complete audit trail of protected sprint hours and synchronized Jira backlog tickets."}
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="help-button" onClick={() => exportPDFForJudges(view === "baseline" ? "baseline" : "proposal")}>
                <Printer size={16} /> Export PDF for Judges
              </Button>
            </div>
          </div>

          {/* Project Summary Strip */}
          <div className="project-strip">
            <div className="project-info">
              <div className="project-symbol"><BriefcaseBusiness size={17} /></div>
              <div>
                <div className="project-title">Q4 Enterprise ERP Rollout</div>
                <div className="project-subtitle">Acme Corp <span>·</span> Blended Rate: ${hourlyRate}/hr</div>
              </div>
            </div>
            <div className="project-meta">
              <div className="meta-item">
                <span className="meta-label">BASELINE CAPACITY</span>
                <strong>{deliverables.length * 50}h <span>(${(deliverables.length * 50 * hourlyRate).toLocaleString()})</span></strong>
              </div>
              <div className="meta-divider" />
              <div className="meta-item health-meta">
                <span className="meta-label">CREDIT HEALTH</span>
                <strong><span className="health-dot" />Optimal <span className="health-trend"><Zap size={13} /> 2.52 Free</span></strong>
              </div>
            </div>
          </div>

          {/* VIEW 1: Scope Analyzer */}
          {view === "analyzer" && (
            <AnalyzerView
              notes={notes}
              setNotes={setNotes}
              findings={findings}
              hourlyRate={hourlyRate}
              onAudit={() => analyzeInput(notes)}
              onSelectScenario={(sc) => {
                setNotes(sampleScenarios[sc] ?? sampleScenarios.urgent);
                analyzeInput(sampleScenarios[sc] ?? sampleScenarios.urgent);
              }}
              onApproveToJira={handleApproveToJira}
              onGenerateCR={handleGenerateCR}
            />
          )}

          {/* VIEW 2: Change Proposals */}
          {view === "proposal" && (
            <ProposalView
              proposal={activeProposal}
              hourlyRate={hourlyRate}
              onAuthorize={handleAuthorizeCR}
              onExportPDF={() => exportPDFForJudges("proposal")}
              onNotify={notify}
            />
          )}

          {/* VIEW 3: Baseline Vault */}
          {view === "baseline" && (
            <BaselineView
              deliverables={deliverables}
              setDeliverables={setDeliverables}
              hourlyRate={hourlyRate}
              setHourlyRate={setHourlyRate}
              onExportPDF={() => exportPDFForJudges("baseline")}
              onNotify={notify}
            />
          )}

          {/* VIEW 4: Audit & Margin Log */}
          {view === "audit" && (
            <AuditView
              auditLogs={auditLogs}
              onNotify={notify}
            />
          )}

          <footer className="page-footer">
            <span><span className="footer-status-dot" /> All models operational</span>
            <span>ScopeGuard AI · Codegeist 2026</span>
          </footer>
        </div>
      </main>

      {toast && <div className="toast-message" role="status"><Check size={16} />{toast}</div>}
    </div>
  );
}

// -------------------------------------------------------------
// SUB-COMPONENTS
// -------------------------------------------------------------

function AnalyzerView({
  notes, setNotes, findings, hourlyRate, onAudit, onSelectScenario, onApproveToJira, onGenerateCR
}: {
  notes: string;
  setNotes: (v: string) => void;
  findings: Finding[];
  hourlyRate: number;
  onAudit: () => void;
  onSelectScenario: (sc: string) => void;
  onApproveToJira: (f: Finding) => void;
  onGenerateCR: (f: Finding) => void;
}) {
  const outCount = findings.filter((f) => f.status === "OUT-OF-SCOPE").length;
  const totalProtectedHours = findings.filter((f) => f.status === "OUT-OF-SCOPE").reduce((acc, curr) => acc + curr.hours, 0);
  const totalCreditImpact = findings.reduce((acc, curr) => acc + curr.creditCost, 0);

  return (
    <>
      <div className="section-toolbar">
        <div className="section-label"><span className="live-indicator" /> SCOPE & CREDIT AUDIT ENGINE</div>
        <div className="toolbar-actions">
          <span className="reviewed-by"><div className="mini-avatar">RL</div> Live Audit Mode</span>
        </div>
      </div>

      <section className="analyzer-grid">
        {/* Left: Input Panel */}
        <div className="intake-panel">
          <div className="panel-head">
            <div className="panel-title-wrap">
              <div className="panel-icon intake-icon"><FileText size={17} /></div>
              <div>
                <h2>Brief & Scope Intake</h2>
                <p>Paste client emails, sprint requests, or hackathon brief changes.</p>
              </div>
            </div>
            <Select defaultValue="urgent" onValueChange={onSelectScenario}>
              <SelectTrigger className="scenario-select"><SelectValue placeholder="Preset Briefs" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="urgent">Urgent Feature Request</SelectItem>
                <SelectItem value="api">Third-party API Request</SelectItem>
                <SelectItem value="credit">AI Gateway Token Burst</SelectItem>
                <SelectItem value="meeting">Steering Meeting Notes</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="note-editor-wrap">
            <div className="note-editor-top">
              <span>SCOPE NOTES & BRIEF</span>
              <Button size="icon" variant="ghost" className="editor-menu"><Sparkles size={16} /></Button>
            </div>
            <Textarea
              className="note-editor"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Paste brief or request here..."
              rows={6}
            />
            <div className="editor-footer">
              <span><CheckCheck size={14} /> {notes.trim().split(/\s+/).filter(Boolean).length} words</span>
              <span>Input Ready</span>
            </div>
          </div>

          <div className="baseline-reference">
            <ShieldCheck size={16} />
            <div>
              <strong>Compared Against Baseline SOW v2.4</strong>
              <span>Checked with approved deliverable registry at ${hourlyRate}/hr</span>
            </div>
            <ArrowRight size={15} />
          </div>

          <Button onClick={onAudit} className="audit-button">
            <Sparkles size={16} /> Run AI Scope & Credit Assessment <ArrowRight size={16} />
          </Button>

          <div className="audit-footnote">
            <span className="secure-mark"><Zap size={13} /></span>
            Estimates AI Gateway credit consumption & sprint margin impact.
          </div>
        </div>

        {/* Right: Results Panel */}
        <div className="results-panel">
          <div className="results-head">
            <div>
              <div className="result-title-row">
                <h2>Audit Findings & Priority</h2>
                <Badge className="demo-badge">AI GATEWAY EVALUATION</Badge>
              </div>
              <p>{findings.length} items parsed against baseline requirements.</p>
            </div>
          </div>

          <div className="metrics-grid">
            <div className="metric-card">
              <div className="metric-icon green"><ListChecks size={15} /></div>
              <span className="metric-label">IN-SCOPE BACKLOG</span>
              <div className="metric-value">{String(findings.filter((f) => f.status === "IN-SCOPE").length).padStart(2, "0")}</div>
              <div className="metric-subtext">Sprint ready</div>
            </div>
            <div className="metric-card">
              <div className="metric-icon red"><ShieldAlert size={15} /></div>
              <span className="metric-label">SCOPE DRIFT RISK</span>
              <div className="metric-value">{String(outCount).padStart(2, "0")}</div>
              <div className="metric-subtext">Unbudgeted items</div>
            </div>
            <div className="metric-card">
              <div className="metric-icon blue"><Banknote size={15} /></div>
              <span className="metric-label">MARGIN AT RISK</span>
              <div className="metric-value">${(totalProtectedHours * hourlyRate).toLocaleString()}</div>
              <div className="metric-subtext">{totalProtectedHours}h dev effort</div>
            </div>
          </div>

          <div className="queue-heading">
            <div>
              <h3>Actionable Recommendations <span>{findings.length}</span></h3>
              <p>Approve in-scope work to Jira or generate paid change requests.</p>
            </div>
            <Badge variant="outline" className="text-xs">Est. Credit: ~{totalCreditImpact.toFixed(2)} pts</Badge>
          </div>

          <div className="findings-list">
            {findings.map((item) => (
              <article key={item.id} className={`finding-card ${item.status === "OUT-OF-SCOPE" ? "finding-risk" : ""}`}>
                <div className="finding-top">
                  <div className="finding-heading">
                    <span className={`finding-marker ${item.status === "IN-SCOPE" ? "status-in" : item.status === "OUT-OF-SCOPE" ? "status-out" : "status-clarify"}`} />
                    <h4>{item.title}</h4>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-[11px] font-mono">{item.priority}</Badge>
                    <Badge className={`status-badge ${item.status === "IN-SCOPE" ? "status-in" : item.status === "OUT-OF-SCOPE" ? "status-out" : "status-clarify"}`}>
                      {item.jiraKey ? `Synced: ${item.jiraKey}` : item.status}
                    </Badge>
                  </div>
                </div>

                <div className="finding-category">{item.category}</div>

                <div className="finding-impact">
                  <span><Clock3 size={13} /> {item.hours}h dev effort</span>
                  <span className="impact-dot" />
                  <span className={item.status === "OUT-OF-SCOPE" ? "risk-cost" : ""}>
                    ${(item.hours * hourlyRate).toLocaleString()} cost impact
                  </span>
                  <span className="impact-dot" />
                  <span><Zap size={13} /> {item.creditCost} credits</span>
                </div>

                <div className="finding-rationale">
                  <Sparkles size={13} />
                  <span>{item.rationale}</span>
                </div>

                <div className="finding-actions">
                  {item.jiraKey ? (
                    <div className="flex items-center gap-2 text-xs text-emerald-600 font-medium">
                      <CheckCheck size={15} /> Synced to Atlassian Jira Backlog ({item.jiraKey})
                    </div>
                  ) : item.status === "OUT-OF-SCOPE" ? (
                    <>
                      <Button size="sm" className="action-cr" onClick={() => onGenerateCR(item)}>
                        <FilePlus2 size={14} /> Generate Paid Change Request
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => onApproveToJira(item)}>
                        <Check size={14} /> Force to Backlog
                      </Button>
                    </>
                  ) : item.status === "NEEDS CLARIFICATION" ? (
                    <>
                      <Button size="sm" className="action-clarify" onClick={() => onGenerateCR(item)}>
                        <CircleHelp size={14} /> Request Clarification / Quote
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => onApproveToJira(item)}>
                        <Check size={14} /> Approve to Backlog
                      </Button>
                    </>
                  ) : (
                    <Button size="sm" variant="outline" className="action-approved" onClick={() => onApproveToJira(item)}>
                      <Check size={14} /> Approve to Jira Backlog
                    </Button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function ProposalView({
  proposal, hourlyRate, onAuthorize, onExportPDF, onNotify
}: {
  proposal: { id: string; title: string; hours: number; creditCost: number; rationale: string };
  hourlyRate: number;
  onAuthorize: () => void;
  onExportPDF: () => void;
  onNotify: (msg: string) => void;
}) {
  const totalCost = proposal.hours * hourlyRate;

  const copyText = async () => {
    const text = `SCOPEGUARD CHANGE ORDER (${proposal.id})\nItem: ${proposal.title}\nEffort: ${proposal.hours} hrs @ $${hourlyRate}/hr = $${totalCost.toLocaleString()}\nRationale: ${proposal.rationale}`;
    try {
      await navigator.clipboard.writeText(text);
      onNotify("Change proposal copied to clipboard");
    } catch {
      onNotify("Ready to copy");
    }
  };

  return (
    <div className="content-view proposal-view">
      <div className="view-toolbar">
        <div>
          <div className="section-label"><span className="live-indicator" /> FORMAL CHANGE REQUEST <span className="section-id">{proposal.id}</span></div>
        </div>
        <div className="view-toolbar-buttons">
          <Button variant="outline" onClick={copyText}><Copy size={15} /> Copy Text</Button>
          <Button className="audit-button compact-button" onClick={onExportPDF}><Printer size={15} /> Export PDF for Judges</Button>
        </div>
      </div>

      <div className="proposal-layout">
        <div className="proposal-document">
          <div className="document-topline">
            <div className="document-brand">
              <div className="brand-mark small-mark"><ShieldCheck size={16} /></div>
              <span>SCOPEGUARD <b>·</b> ATOMIZED CHANGE ORDER</span>
            </div>
            <Badge className="proposal-status">READY FOR SIGN-OFF</Badge>
          </div>

          <div className="document-title">
            <span>REFERENCE: {proposal.id}</span>
            <h2>{proposal.title}</h2>
            <p>Prepared for Acme Corporation <span>·</span> Codegeist 2026 Evaluation</p>
          </div>

          <div className="document-rule" />

          <div className="document-copy">
            <h3>Scope Analysis & Justification</h3>
            <p>{proposal.rationale}</p>
          </div>

          <div className="proposal-table">
            <div className="proposal-table-head">
              <span>UNBUDGETED DELIVERABLE</span>
              <span>EFFORT</span>
              <span>TOTAL VALUE</span>
            </div>
            <div className="proposal-row">
              <div>
                <strong>{proposal.title}</strong>
                <small>Includes AI Gateway integration and automated pipeline testing</small>
              </div>
              <span>{proposal.hours}h</span>
              <strong>${totalCost.toLocaleString()}</strong>
            </div>
          </div>

          <div className="proposal-totals">
            <div><span>Estimated Effort</span><strong>{proposal.hours} hours</strong></div>
            <div><span>Contract Hourly Rate</span><strong>${hourlyRate} / hour</strong></div>
            <div><span>AI Compute Budget</span><strong>~{proposal.creditCost} credits</strong></div>
            <div className="proposal-total">
              <span>Change Request Total</span>
              <strong>${totalCost.toLocaleString()}.00</strong>
            </div>
          </div>

          <div className="timeline-notice">
            <div className="timeline-icon"><Clock3 size={16} /></div>
            <div>
              <strong>Schedule Impact</strong>
              <span>Estimated delivery addition: +1 sprint upon authorization</span>
            </div>
          </div>

          <div className="pt-6">
            <Button onClick={onAuthorize} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-3">
              <CheckCheck size={17} className="mr-2" /> Authorize Change Order & Record to Audit Log
            </Button>
          </div>
        </div>

        <aside className="proposal-aside">
          <div className="aside-heading">
            <div className="aside-icon"><Gauge size={17} /></div>
            <div>
              <h3>Margin Protected</h3>
              <p>Prevented unbilled creep</p>
            </div>
          </div>
          <div className="protection-amount">${totalCost.toLocaleString()}<span>.00</span></div>
          <div className="protection-caption">Unbudgeted work converted to billable scope</div>
          <div className="aside-rule" />
          <div className="aside-stat"><span>Effort</span><strong>{proposal.hours} hrs</strong></div>
          <div className="aside-stat"><span>Agreed Rate</span><strong>${hourlyRate}/hr</strong></div>
          <div className="aside-stat"><span>Schedule</span><strong>+1 Sprint</strong></div>

          <Button className="audit-button aside-export mt-4" onClick={onExportPDF}>
            <Printer size={15} /> Export PDF for Judges
          </Button>
          <Button variant="outline" className="aside-copy" onClick={copyText}>
            <Copy size={14} /> Copy Proposal Text
          </Button>
        </aside>
      </div>
    </div>
  );
}

function BaselineView({
  deliverables, setDeliverables, hourlyRate, setHourlyRate, onExportPDF, onNotify
}: {
  deliverables: Deliverable[];
  setDeliverables: React.Dispatch<React.SetStateAction<Deliverable[]>>;
  hourlyRate: number;
  setHourlyRate: (r: number) => void;
  onExportPDF: () => void;
  onNotify: (m: string) => void;
}) {
  const [newName, setNewName] = useState("");
  const [newDetails, setNewDetails] = useState("");

  const addDeliverable = () => {
    if (!newName.trim()) {
      onNotify("Deliverable name cannot be blank");
      return;
    }
    const nextId = `D-${String(deliverables.length + 1).padStart(2, "0")}`;
    setDeliverables([...deliverables, { id: nextId, name: newName, details: newDetails || "Standard approved scope" }]);
    setNewName("");
    setNewDetails("");
    onNotify(`Added deliverable ${nextId} to baseline`);
  };

  const removeDeliverable = (id: string) => {
    setDeliverables(deliverables.filter((d) => d.id !== id));
    onNotify(`Removed deliverable ${id}`);
  };

  return (
    <div className="content-view baseline-view">
      <div className="section-toolbar baseline-toolbar">
        <div>
          <div className="section-label"><span className="live-indicator" /> STATEMENT OF WORK GOVERNANCE <span className="section-id">v2.4</span></div>
          <h2>Project Baseline Vault & Rates</h2>
          <p>Configure deliverables and blended hourly rates used by the AI Scope Engine.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onExportPDF}><Printer size={15} /> Export PDF for Judges</Button>
        </div>
      </div>

      <div className="baseline-stats">
        <div className="baseline-stat">
          <span>BLENDED HOURLY RATE</span>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xl font-bold">$</span>
            <Input
              type="number"
              className="w-24 h-8 text-base font-bold"
              value={hourlyRate}
              onChange={(e) => setHourlyRate(Number(e.target.value) || 0)}
            />
            <span className="text-xs text-muted-foreground">/ hr</span>
          </div>
          <small>Dynamic rate applied to audits</small>
        </div>
        <div className="baseline-stat">
          <span>DELIVERABLES IN SCOPE</span>
          <strong>{deliverables.length} Deliverables</strong>
          <small>Approved by contract</small>
        </div>
        <div className="baseline-stat">
          <span>TOTAL CONTRACT VALUE</span>
          <strong>${(deliverables.length * 50 * hourlyRate).toLocaleString()}</strong>
          <small>~{deliverables.length * 50} estimated hours</small>
        </div>
        <div className="baseline-stat">
          <span>GOVERNANCE STATUS</span>
          <strong className="text-emerald-600">Active Vault</strong>
          <small>Codegeist 2026 Ready</small>
        </div>
      </div>

      <div className="baseline-main-grid">
        <div className="baseline-section">
          <div className="baseline-section-heading">
            <div>
              <h3><CheckCheck size={17} /> Approved Deliverables Registry</h3>
              <p>Items in this list will be classified as IN-SCOPE by default.</p>
            </div>
            <Badge className="deliverable-count">{deliverables.length} ACTIVE</Badge>
          </div>

          <div className="deliverable-list">
            {deliverables.map((d) => (
              <div className="deliverable-row" key={d.id}>
                <div className="deliverable-check"><Check size={13} /></div>
                <div className="deliverable-copy">
                  <strong>{d.name}</strong>
                  <span>{d.details}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="deliverable-id">{d.id}</span>
                  <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive" onClick={() => removeDeliverable(d.id)}>
                    <Trash2 size={13} />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Add New Deliverable */}
          <div className="p-4 bg-muted/40 rounded-lg mt-4 border">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Add Deliverable to Baseline</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-2">
              <Input placeholder="Deliverable name..." value={newName} onChange={(e) => setNewName(e.target.value)} />
              <Input placeholder="Scope specifications / details..." value={newDetails} onChange={(e) => setNewDetails(e.target.value)} />
            </div>
            <Button size="sm" onClick={addDeliverable} className="w-full">
              <Plus size={14} className="mr-1" /> Add Deliverable to SOW
            </Button>
          </div>
        </div>

        <div className="baseline-section boundaries-section">
          <div className="baseline-section-heading">
            <div>
              <h3><ShieldAlert size={17} /> Default Scope Boundaries</h3>
              <p>Automatically triggers OUT-OF-SCOPE warnings.</p>
            </div>
          </div>
          <div className="boundary-list">
            {[
              ["Custom batch report exports", "Any export exceeding standard viewing (CSV/Excel bulk)"],
              ["Third-party API connectors", "Outside the two named baseline integration vendors"],
              ["Custom database schema fields", "New data attributes not mapped in SOW v2.4"],
              ["High-frequency AI token workflows", "Pipelines exceeding baseline credit quotas"],
            ].map(([title, desc]) => (
              <div className="boundary-row" key={title}>
                <span className="boundary-mark"><ArrowUpRight size={13} /></span>
                <div><strong>{title}</strong><span>{desc}</span></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function AuditView({ auditLogs, onNotify }: { auditLogs: AuditRecord[]; onNotify: (msg: string) => void }) {
  const approvedCount = auditLogs.filter((l) => l.status === "Approved CR").length;

  return (
    <div className="content-view audit-view">
      <div className="section-toolbar audit-toolbar">
        <div>
          <div className="section-label"><span className="live-indicator" /> SCOPE GOVERNANCE REPOSITORY</div>
          <h2>Executive Margin & Audit Log</h2>
          <p>Every scope decision and synchronized Jira ticket recorded in real time.</p>
        </div>
        <Button variant="outline" onClick={() => onNotify("Audit log snapshot ready")}><FileText size={15} /> Export Audit Log</Button>
      </div>

      <div className="audit-overview">
        <div className="audit-overview-card">
          <div className="overview-icon green"><Banknote size={17} /></div>
          <span>TOTAL VALUE PROTECTED</span>
          <strong>$21,750</strong>
          <small><ArrowUpRight size={12} /> {approvedCount} approved change orders</small>
        </div>
        <div className="audit-overview-card">
          <div className="overview-icon blue"><ScanSearch size={17} /></div>
          <span>LOGGED DECISIONS</span>
          <strong>{auditLogs.length}</strong>
          <small>Real-time sync with Atlassian</small>
        </div>
        <div className="audit-overview-card">
          <div className="overview-icon amber"><Clock3 size={17} /></div>
          <span>CREDIT EFFICIENCY</span>
          <strong>94.2%</strong>
          <small>Zero unbudgeted compute leaks</small>
        </div>
        <div className="audit-overview-card">
          <div className="overview-icon red"><ShieldCheck size={17} /></div>
          <span>GOVERNANCE STATUS</span>
          <strong>100%</strong>
          <small>Compliant with Codegeist 2026</small>
        </div>
      </div>

      <div className="log-panel">
        <div className="log-panel-head">
          <div>
            <h3>Audit Decision History</h3>
            <p>Chronological trace of backlog additions and approved change orders.</p>
          </div>
        </div>
        <div className="audit-table-wrap">
          <table className="audit-table">
            <thead>
              <tr>
                <th>DATE</th>
                <th>REQUEST / CHANGE ITEM</th>
                <th>REFERENCE / JIRA</th>
                <th>OUTCOME</th>
                <th>VALUE PROTECTED</th>
                <th>OWNER</th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.map((log) => (
                <tr key={log.id}>
                  <td className="table-date">{log.date}</td>
                  <td className="table-request"><strong>{log.title}</strong></td>
                  <td className="table-reference font-mono font-medium">{log.ref}</td>
                  <td>
                    <Badge className={`log-status ${log.status === "Approved CR" ? "log-approved" : log.status === "Rejected" ? "log-rejected" : "log-backlog"}`}>
                      <span /> {log.status}
                    </Badge>
                  </td>
                  <td className={log.amount.startsWith("+") ? "table-value" : "table-zero"}>{log.amount}</td>
                  <td><div className="owner-chip">{log.owner}</div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
