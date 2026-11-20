import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Activity, ArrowDownRight, ArrowRight, ArrowUpRight, BadgeCheck, Banknote,
  Bell, BookOpen, BriefcaseBusiness, Check, CheckCheck, ChevronDown, CircleHelp,
  Clock3, Copy, Cpu, Download, ExternalLink, FileCheck2, FileClock, FilePlus2, FileText,
  Gauge, History, LayoutDashboard, ListChecks, Menu, MoreHorizontal, Plus, Printer,
  RotateCcw, ScanSearch, Search, Send, Settings2, ShieldAlert, ShieldCheck, Sparkles,
  Trash2, TrendingUp, Users, X, Zap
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
      { title: "ScopeGuard AI — Scope, Margin & AI Token Control (Codegeist 2026)" },
      { name: "description", content: "Atlassian Forge app intercepting scope creep and AI token budget explosion." },
      { property: "og:title", content: "ScopeGuard AI — Scope & Margin Control" },
      { property: "og:description", content: "AI-powered scope governance for Atlassian Jira & Confluence." },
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
  creditCost: number; // AI compute / token impact
  monthlyAiCost: number; // Recurring 2026 AI token cost in USD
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
  aiRecurring: string;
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
  aiAgent: "Hackathon Brief Update (2026): We want an autonomous LLM coding & summary agent running on every Jira issue comment. It should summarize changes in real-time, generate automated change logs, and make prompt calls for 1,000 monthly tickets.",
  meeting: "Client asked for a new approvals dashboard for department heads. They also requested role-based access for regional managers and want to confirm whether scheduled report delivery is part of the original agreement."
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
  const [confluenceVersion, setConfluenceVersion] = useState("v2.4");
  const [confluenceSynced, setConfluenceSynced] = useState(true);

  // Proposal State with 2026 Dual Cost Matrix
  const [activeProposal, setActiveProposal] = useState<{
    id: string;
    title: string;
    hours: number;
    creditCost: number;
    monthlyAiCost: number;
    rationale: string;
  }>({
    id: "CR-0284",
    title: "ERP Bulk Export & Tax Mapping Extension",
    hours: 44,
    creditCost: 1.85,
    monthlyAiCost: 120,
    rationale: "Unplanned bulk export and tax identifier additions outside the SOW v2.4 baseline.",
  });

  // Audit Logs State
  const [auditLogs, setAuditLogs] = useState<AuditRecord[]>([
    { id: "1", date: "Oct 24, 2026", title: "Bulk report export", ref: "CR-0284", status: "Approved CR", amount: "+$4,800", aiRecurring: "+$45/mo", owner: "RL" },
    { id: "2", date: "Oct 22, 2026", title: "Subsidiary access rules", ref: "ERP-102", status: "Added to sprint", amount: "$0", aiRecurring: "$0", owner: "JM" },
    { id: "3", date: "Oct 18, 2026", title: "Autonomous Jira LLM Summary Agent", ref: "CR-0276", status: "Approved CR", amount: "+$8,250", aiRecurring: "+$180/mo", owner: "RL" },
    { id: "4", date: "Oct 15, 2026", title: "Custom invoice branding", ref: "ERP-099", status: "Rejected", amount: "$0", aiRecurring: "$0", owner: "AK" },
    { id: "5", date: "Oct 11, 2026", title: "Vendor API expansion", ref: "CR-0263", status: "Approved CR", amount: "+$3,600", aiRecurring: "$0", owner: "JM" },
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
      monthlyAiCost: 45,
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
      monthlyAiCost: 0,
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
      monthlyAiCost: 0,
      priority: "P3 - Standard",
      rationale: "Approved in baseline deliverable D-04 (Role-based access control). Allocatable to current sprint.",
    },
  ]);

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 3000);
  };

  // Rule-based Scope & Credit Assessment Engine (2026 Modern Matrix)
  const analyzeInput = (text: string) => {
    const lower = text.toLowerCase();
    const results: Finding[] = [];
    let nextId = 1;

    if (lower.includes("llm") || lower.includes("agent") || lower.includes("prompt") || lower.includes("summary") || lower.includes("token")) {
      results.push({
        id: nextId++,
        title: "Autonomous LLM Jira Issue Summary Agent",
        category: "AI Gateway · Token Budget Impact (2026)",
        status: "OUT-OF-SCOPE",
        hours: 36,
        creditCost: 2.80,
        monthlyAiCost: 210,
        priority: "P1 - Critical",
        rationale: "High AI Gateway token load detected. Will deplete daily credit quota by >65% unless budgeted as recurring SaaS cost.",
      });
    }

    if (lower.includes("export") || lower.includes("bulk") || lower.includes("report") || lower.includes("dashboard")) {
      results.push({
        id: nextId++,
        title: lower.includes("export") ? "Bulk Data & Subsidiary Export Engine" : "Custom Analytics Dashboard",
        category: "Reporting · Scope Addition",
        status: "OUT-OF-SCOPE",
        hours: 28,
        creditCost: 1.15,
        monthlyAiCost: 35,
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
        monthlyAiCost: 0,
        priority: "P1 - Critical",
        rationale: "Deliverable D-05 restricts integration to 2 named partners. Additional APIs require an approved Change Order.",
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
        monthlyAiCost: 0,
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
        monthlyAiCost: 0,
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
      aiRecurring: "$0",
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
      monthlyAiCost: finding.monthlyAiCost,
      rationale: finding.rationale,
    });
    setView("proposal");
    notify(`Drafted Change Request ${crId} with Dual-Cost Matrix`);
  };

  // Action: Authorize Change Order
  const handleAuthorizeCR = () => {
    const amountStr = `+$${(activeProposal.hours * hourlyRate).toLocaleString()}`;
    const recurringStr = activeProposal.monthlyAiCost > 0 ? `+$${activeProposal.monthlyAiCost}/mo` : "$0";
    const newRecord: AuditRecord = {
      id: String(Date.now()),
      date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      title: activeProposal.title,
      ref: activeProposal.id,
      status: "Approved CR",
      amount: amountStr,
      aiRecurring: recurringStr,
      owner: "RL",
    };
    setAuditLogs((prev) => [newRecord, ...prev]);
    setConfluenceSynced(false); // Flag that SOW baseline needs bump
    notify(`Authorized ${activeProposal.id} (${amountStr}) added to Audit Log`);
    setView("audit");
  };

  // Action: 1-Click Confluence SOW Sync
  const handleSyncConfluence = () => {
    const nextVer = `v2.${parseInt(confluenceVersion.replace("v2.", "")) + 1}`;
    setConfluenceVersion(nextVer);
    setConfluenceSynced(true);
    notify(`Baseline SOW synced to Confluence page as ${nextVer}`);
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
        <p><strong>Client:</strong> Acme Global Corp</p>
        <p><strong>Delivery Lead:</strong> Rini Lim</p>
        <p><strong>Date:</strong> ${new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>
        <p><strong>Confluence Baseline:</strong> ${confluenceVersion}</p>
      </div>
      <div class="section">
        <h2>Executive Summary & Scope Classification</h2>
        <p>${activeProposal.rationale}</p>
      </div>
      <table class="data-table">
        <thead>
          <tr>
            <th>Deliverable / Scope Item</th>
            <th>Dev Effort</th>
            <th>One-Time Dev Cost</th>
            <th>Recurring AI Token Cost</th>
            <th>Total Cost</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>${activeProposal.title}</strong><br><small>Evaluated via ScopeGuard AI Heuristic & AI Gateway</small></td>
            <td>${activeProposal.hours} hrs</td>
            <td>$${(activeProposal.hours * hourlyRate).toLocaleString()}</td>
            <td>${activeProposal.monthlyAiCost > 0 ? `$${activeProposal.monthlyAiCost}/month` : "None"}</td>
            <td><strong>$${(activeProposal.hours * hourlyRate).toLocaleString()}</strong></td>
          </tr>
        </tbody>
      </table>
      <div class="section">
        <h2>Atlassian Ecosystem Verification</h2>
        <p>✓ Automated Jira ticket creation authorized.<br>✓ Confluence SOW amendment scheduled for version bump.<br>✓ Audit hash recorded on immutable ledger.</p>
      </div>
      <div class="signatures">
        <div class="sig-line">Prepared by (ScopeGuard AI Lead): Rini Lim</div>
        <div class="sig-line">Client Representative Sign-off: _______________________</div>
      </div>
    ` : `
      <div class="header">
        <h1>PROJECT BASELINE & DELIVERABLES SPECIFICATION</h1>
        <p class="sub">Atlassian Confluence Sync Snapshot · ${confluenceVersion}</p>
      </div>
      <div class="meta-box">
        <p><strong>Baseline Version:</strong> ${confluenceVersion}</p>
        <p><strong>Hourly Billing Rate:</strong> $${hourlyRate}/hour</p>
        <p><strong>Status:</strong> Locked & Verified against SOW Contract</p>
      </div>
      <table class="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Deliverable Name</th>
            <th>Boundary & Acceptance Criteria</th>
          </tr>
        </thead>
        <tbody>
          ${deliverables.map(d => `
            <tr>
              <td><strong>${d.id}</strong></td>
              <td>${d.name}</td>
              <td>${d.details}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    `;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${title}</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; padding: 40px; color: #172B4D; line-height: 1.6; }
            .header { border-bottom: 3px solid #0052CC; padding-bottom: 12px; margin-bottom: 24px; }
            h1 { margin: 0; color: #0052CC; font-size: 24px; letter-spacing: -0.5px; }
            .sub { margin: 4px 0 0 0; color: #626F86; font-size: 13px; font-weight: 500; }
            .meta-box { background: #F4F5F7; border-left: 4px solid #0052CC; padding: 14px 18px; margin-bottom: 24px; font-size: 13px; display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
            .meta-box p { margin: 0; }
            .section h2 { font-size: 16px; border-bottom: 1px solid #DFE1E6; padding-bottom: 6px; margin-top: 24px; color: #091E42; }
            .data-table { width: 100%; border-collapse: collapse; margin-top: 14px; font-size: 13px; }
            .data-table th { background: #091E42; color: #FFFFFF; text-align: left; padding: 10px; font-weight: 600; }
            .data-table td { padding: 10px; border-bottom: 1px solid #DFE1E6; }
            .signatures { margin-top: 50px; display: flex; justify-content: space-between; font-size: 13px; }
            .sig-line { border-top: 1px solid #091E42; width: 45%; padding-top: 8px; }
            @media print {
              body { padding: 0; }
              @page { margin: 20mm; }
            }
          </style>
        </head>
        <body>
          ${contentHtml}
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 400);
  };

  const totalProtectedValue = auditLogs
    .filter((l) => l.status === "Approved CR")
    .reduce((acc, curr) => acc + parseInt(curr.amount.replace(/[^0-9]/g, "") || "0"), 0);

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#172B4D] flex flex-col font-sans">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#091E42] text-white px-4 py-2.5 rounded shadow-lg text-xs flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2">
          <BadgeCheck className="h-4 w-4 text-[#36B37E]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Top Navigation Bar (Atlassian Blue Bar) */}
      <header className="bg-[#0052CC] text-white sticky top-0 z-30 shadow-sm border-b border-[#0047B3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => setView("analyzer")}>
              <div className="w-8 h-8 rounded bg-white/15 flex items-center justify-center font-bold text-white tracking-wider">
                <ShieldCheck className="h-5 w-5 text-white" />
              </div>
              <div className="leading-tight">
                <div className="font-bold text-sm tracking-tight flex items-center gap-1.5">
                  ScopeGuard AI
                  <span className="text-[10px] bg-[#091E42]/40 text-blue-100 px-1.5 py-0.5 rounded font-mono font-normal">
                    Codegeist '26
                  </span>
                </div>
                <div className="text-[11px] text-blue-100/80 font-normal">
                  Jira & Confluence Sentinel
                </div>
              </div>
            </div>

            {/* Desktop Tabs */}
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = view === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setView(item.id)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                      active
                        ? "bg-white/20 text-white shadow-inner font-semibold"
                        : "text-blue-100 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden sm:flex items-center gap-2 text-[11px] bg-white/10 px-2.5 py-1 rounded text-blue-100">
              <Cpu className="h-3.5 w-3.5 text-[#36B37E]" />
              <span>Confluence: <strong>{confluenceVersion}</strong></span>
              {!confluenceSynced && (
                <span className="text-amber-300 font-bold animate-pulse">● Unsynced</span>
              )}
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => exportPDFForJudges(view === "proposal" ? "proposal" : "baseline")}
              className="h-8 text-xs bg-white text-[#0052CC] border-transparent hover:bg-blue-50 font-medium flex items-center gap-1.5 shadow-sm"
            >
              <Printer className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Export PDF</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6">
        {/* Banner: Atlassian Forge Sentinel Status */}
        <div className="mb-5 bg-white border border-[#DFE1E6] rounded-md p-3 px-4 shadow-2xs flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <span className="flex h-2.5 w-2.5 rounded-full bg-[#36B37E]" />
            <span className="font-semibold text-[#091E42]">Atlassian Forge Sentinel:</span>
            <span className="text-[#626F86]">Monitoring Jira comments, Slack threads & LLM Gateway usage</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[#626F86]">Active Rate: <strong>${hourlyRate}/hr</strong></span>
            <span className="text-[#DFE1E6]">|</span>
            <span className="text-[#0052CC] font-semibold flex items-center gap-1 cursor-pointer" onClick={() => setView("audit")}>
              Protected Margin: ${totalProtectedValue.toLocaleString()}
              <ArrowRight className="h-3 w-3" />
            </span>
          </div>
        </div>

        {/* View 1: Scope Analyzer with Dual-Cost Matrix */}
        {view === "analyzer" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Intake Input */}
            <div className="lg:col-span-5 bg-white border border-[#DFE1E6] rounded-lg p-5 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-sm font-bold text-[#091E42] flex items-center gap-2">
                    <ScanSearch className="h-4 w-4 text-[#0052CC]" />
                    Client Notes & Meeting Intake
                  </h2>
                  <Badge variant="outline" className="text-[10px] text-[#626F86]">
                    Jira Issue Panel
                  </Badge>
                </div>
                <p className="text-xs text-[#626F86] mb-3">
                  Paste emails, meeting summaries, or client Jira comments. The sentinel evaluates scope creep and AI token impact against the SOW baseline.
                </p>

                {/* Scenario Presets */}
                <div className="mb-3">
                  <label className="text-[11px] font-semibold text-[#44546F] block mb-1">
                    Quick Scenario Presets:
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      onClick={() => setNotes(sampleScenarios.urgent)}
                      className="text-[10px] bg-[#F4F5F7] hover:bg-[#EBECF0] text-[#091E42] px-2 py-1 rounded border border-[#DFE1E6]"
                    >
                      Export & Tax (Urgent)
                    </button>
                    <button
                      onClick={() => setNotes(sampleScenarios.aiAgent)}
                      className="text-[10px] bg-purple-50 hover:bg-purple-100 text-purple-700 px-2 py-1 rounded border border-purple-200 font-semibold"
                    >
                      ★ 2026 AI Agent Token
                    </button>
                    <button
                      onClick={() => setNotes(sampleScenarios.api)}
                      className="text-[10px] bg-[#F4F5F7] hover:bg-[#EBECF0] text-[#091E42] px-2 py-1 rounded border border-[#DFE1E6]"
                    >
                      3rd-Party API
                    </button>
                  </div>
                </div>

                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={8}
                  className="w-full text-xs font-mono p-3 rounded border-[#DFE1E6] focus:border-[#0052CC] focus:ring-1 focus:ring-[#0052CC] bg-[#FAFBFC]"
                  placeholder="Paste client notes or Jira ticket conversation here..."
                />
              </div>

              <div className="pt-4 mt-4 border-t border-[#DFE1E6] flex items-center justify-between">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setNotes("")}
                  className="text-xs text-[#626F86] hover:text-[#091E42]"
                >
                  <RotateCcw className="h-3 w-3 mr-1" />
                  Clear
                </Button>
                <Button
                  size="sm"
                  onClick={() => analyzeInput(notes)}
                  className="bg-[#0052CC] hover:bg-[#0047B3] text-white text-xs font-medium px-4 shadow-sm flex items-center gap-1.5"
                >
                  <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                  Run AI Scope & Margin Audit
                </Button>
              </div>
            </div>

            {/* Right Column: Findings & Dual-Cost Impact Cards */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#091E42] flex items-center gap-2">
                  <ListChecks className="h-4 w-4 text-[#0052CC]" />
                  Audit Findings & Recommendations ({findings.length})
                </h2>
                <span className="text-[11px] text-[#626F86]">
                  Baseline: <strong>{confluenceVersion} (SOW Contract)</strong>
                </span>
              </div>

              {findings.map((item) => {
                const isOutOfScope = item.status === "OUT-OF-SCOPE";
                const isClarify = item.status === "NEEDS CLARIFICATION";
                const cost = item.hours * hourlyRate;

                return (
                  <div
                    key={item.id}
                    className={`bg-white border rounded-lg p-4 shadow-2xs transition-all ${
                      isOutOfScope
                        ? "border-l-4 border-l-[#DE350B] border-[#DFE1E6]"
                        : isClarify
                        ? "border-l-4 border-l-[#FFAB00] border-[#DFE1E6]"
                        : "border-l-4 border-l-[#36B37E] border-[#DFE1E6]"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-[#091E42]">{item.title}</span>
                          {item.jiraKey && (
                            <Badge className="bg-[#0052CC] text-white text-[10px]">
                              {item.jiraKey}
                            </Badge>
                          )}
                        </div>
                        <span className="text-[11px] text-[#626F86]">{item.category}</span>
                      </div>

                      <Badge
                        className={`text-[10px] font-bold px-2 py-0.5 ${
                          isOutOfScope
                            ? "bg-[#FFEBE6] text-[#DE350B] border-[#FFBDAD]"
                            : isClarify
                            ? "bg-[#FFF0B3] text-[#172B4D] border-[#FFE380]"
                            : "bg-[#E3FCEF] text-[#006644] border-[#ABF5D1]"
                        }`}
                      >
                        {item.status}
                      </Badge>
                    </div>

                    <p className="text-xs text-[#44546F] mb-3 bg-[#F4F5F7] p-2 rounded">
                      <strong>AI Rationale:</strong> {item.rationale}
                    </p>

                    {/* Dual-Cost Matrix Grid */}
                    <div className="grid grid-cols-3 gap-2 bg-[#FAFBFC] border border-[#EBECF0] rounded p-2.5 mb-3 text-center">
                      <div>
                        <span className="block text-[10px] text-[#626F86]">Dev Hours</span>
                        <strong className="text-xs text-[#091E42]">+{item.hours} hrs</strong>
                      </div>
                      <div>
                        <span className="block text-[10px] text-[#626F86]">Direct Dev Cost</span>
                        <strong className={`text-xs ${isOutOfScope ? "text-[#DE350B]" : "text-[#091E42]"}`}>
                          ${cost.toLocaleString()}
                        </strong>
                      </div>
                      <div>
                        <span className="block text-[10px] text-[#626F86]">AI Token Impact</span>
                        <strong className="text-xs text-purple-700">
                          {item.monthlyAiCost > 0 ? `+$${item.monthlyAiCost}/mo` : `~${item.creditCost} credits`}
                        </strong>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#F4F5F7]">
                      {isOutOfScope && (
                        <Button
                          size="sm"
                          onClick={() => handleGenerateCR(item)}
                          className="bg-[#DE350B] hover:bg-[#BF2600] text-white text-xs font-medium h-7 px-3"
                        >
                          Generate Paid Change Request
                        </Button>
                      )}
                      {!item.jiraKey && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleApproveToJira(item)}
                          className="text-xs h-7 border-[#DFE1E6] hover:bg-[#F4F5F7] text-[#091E42]"
                        >
                          Approve to Jira Backlog
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* View 2: Change Proposals & Dual-Cost Builder */}
        {view === "proposal" && (
          <div className="bg-white border border-[#DFE1E6] rounded-lg p-6 shadow-xs max-w-4xl mx-auto">
            <div className="flex items-center justify-between pb-4 border-b border-[#DFE1E6] mb-6">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-[#091E42]">
                    Change Order Request: {activeProposal.id}
                  </h2>
                  <Badge className="bg-amber-100 text-amber-800 text-[10px]">
                    Draft Proposal
                  </Badge>
                </div>
                <p className="text-xs text-[#626F86]">
                  Dual-cost quote for out-of-scope work prepared for client sign-off.
                </p>
              </div>

              <Button
                size="sm"
                variant="outline"
                onClick={() => exportPDFForJudges("proposal")}
                className="text-xs flex items-center gap-1.5"
              >
                <Printer className="h-3.5 w-3.5" />
                Export PDF for Judges
              </Button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-[#091E42] block mb-1">
                  Change Request Title
                </label>
                <Input
                  value={activeProposal.title}
                  onChange={(e) => setActiveProposal({ ...activeProposal, title: e.target.value })}
                  className="text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-bold text-[#091E42] block mb-1">
                    Billable Dev Hours
                  </label>
                  <Input
                    type="number"
                    value={activeProposal.hours}
                    onChange={(e) => setActiveProposal({ ...activeProposal, hours: Number(e.target.value) || 0 })}
                    className="text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#091E42] block mb-1">
                    Hourly Billing Rate ($)
                  </label>
                  <Input
                    type="number"
                    value={hourlyRate}
                    onChange={(e) => setHourlyRate(Number(e.target.value) || 150)}
                    className="text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#091E42] block mb-1">
                    Recurring AI Token Cost ($/mo)
                  </label>
                  <Input
                    type="number"
                    value={activeProposal.monthlyAiCost}
                    onChange={(e) => setActiveProposal({ ...activeProposal, monthlyAiCost: Number(e.target.value) || 0 })}
                    className="text-xs font-semibold text-purple-700"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-[#091E42] block mb-1">
                  Scope Assessment & SOW Baseline Justification
                </label>
                <Textarea
                  value={activeProposal.rationale}
                  onChange={(e) => setActiveProposal({ ...activeProposal, rationale: e.target.value })}
                  rows={3}
                  className="text-xs font-mono"
                />
              </div>

              {/* Summary Card */}
              <div className="bg-[#F4F5F7] p-4 rounded-lg border border-[#DFE1E6] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] text-[#626F86] block">Total Financial Impact</span>
                  <div className="text-lg font-bold text-[#DE350B]">
                    ${(activeProposal.hours * hourlyRate).toLocaleString()}
                    {activeProposal.monthlyAiCost > 0 && (
                      <span className="text-xs font-normal text-purple-700 ml-2">
                        + ${activeProposal.monthlyAiCost}/mo LLM tokens
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setView("analyzer")}
                    className="text-xs"
                  >
                    Back to Analyzer
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleAuthorizeCR}
                    className="bg-[#0052CC] hover:bg-[#0047B3] text-white text-xs font-semibold px-4"
                  >
                    Authorize Change Order & Record to Audit Log
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* View 3: Project Baseline Vault & Confluence Sync */}
        {view === "baseline" && (
          <div className="bg-white border border-[#DFE1E6] rounded-lg p-6 shadow-xs max-w-5xl mx-auto">
            <div className="flex flex-wrap items-center justify-between pb-4 border-b border-[#DFE1E6] mb-6 gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-[#091E42]">
                    Project Baseline Vault (Confluence SOW)
                  </h2>
                  <Badge className="bg-[#E3FCEF] text-[#006644] text-[10px]">
                    {confluenceVersion} Locked
                  </Badge>
                </div>
                <p className="text-xs text-[#626F86]">
                  Contractual deliverables defining the boundary for automated Jira scope detection.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  onClick={handleSyncConfluence}
                  className="bg-[#0052CC] hover:bg-[#0047B3] text-white text-xs flex items-center gap-1.5"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Sync to Confluence SOW
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => exportPDFForJudges("baseline")}
                  className="text-xs flex items-center gap-1.5"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Export Baseline PDF
                </Button>
              </div>
            </div>

            {/* Editable Deliverables Table */}
            <div className="border border-[#DFE1E6] rounded-lg overflow-hidden">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#F4F5F7] text-[#44546F] font-semibold border-b border-[#DFE1E6]">
                  <tr>
                    <th className="p-3 w-20">ID</th>
                    <th className="p-3 w-1/3">Deliverable Name</th>
                    <th className="p-3">Agreed Acceptance Boundary</th>
                    <th className="p-3 w-16 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DFE1E6]">
                  {deliverables.map((d) => (
                    <tr key={d.id} className="hover:bg-[#FAFBFC]">
                      <td className="p-3 font-mono font-bold text-[#0052CC]">{d.id}</td>
                      <td className="p-3 font-semibold text-[#091E42]">{d.name}</td>
                      <td className="p-3 text-[#44546F]">{d.details}</td>
                      <td className="p-3 text-center">
                        <button
                          onClick={() => setDeliverables(deliverables.filter(item => item.id !== d.id))}
                          className="text-[#626F86] hover:text-[#DE350B]"
                          title="Remove deliverable"
                        >
                          <Trash2 className="h-3.5 w-3.5 mx-auto" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex justify-between items-center text-xs text-[#626F86]">
              <span>Deliverables Count: {deliverables.length}</span>
              <span>Hourly Baseline Rate: ${hourlyRate}/hr</span>
            </div>
          </div>
        )}

        {/* View 4: Executive Margin & Audit Log */}
        {view === "audit" && (
          <div className="bg-white border border-[#DFE1E6] rounded-lg p-6 shadow-xs max-w-5xl mx-auto">
            <div className="flex items-center justify-between pb-4 border-b border-[#DFE1E6] mb-6">
              <div>
                <h2 className="text-base font-bold text-[#091E42]">
                  Executive Margin & Scope Audit Log
                </h2>
                <p className="text-xs text-[#626F86]">
                  Real-time ledger of authorized change requests and Jira backlog items.
                </p>
              </div>

              <div className="text-right">
                <span className="text-[11px] text-[#626F86] block">Protected Revenue</span>
                <span className="text-lg font-bold text-[#36B37E]">
                  ${totalProtectedValue.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="border border-[#DFE1E6] rounded-lg overflow-hidden">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#F4F5F7] text-[#44546F] font-semibold border-b border-[#DFE1E6]">
                  <tr>
                    <th className="p-3">Date</th>
                    <th className="p-3">Title</th>
                    <th className="p-3">Reference</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Dev Revenue</th>
                    <th className="p-3">AI Recurring</th>
                    <th className="p-3">Owner</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DFE1E6]">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-[#FAFBFC]">
                      <td className="p-3 text-[#626F86]">{log.date}</td>
                      <td className="p-3 font-semibold text-[#091E42]">{log.title}</td>
                      <td className="p-3 font-mono text-[#0052CC] font-bold">{log.ref}</td>
                      <td className="p-3">
                        <Badge
                          className={`text-[10px] ${
                            log.status === "Approved CR"
                              ? "bg-[#E3FCEF] text-[#006644]"
                              : log.status === "Added to sprint"
                              ? "bg-[#DEEBFF] text-[#0747A6]"
                              : "bg-[#FFEBE6] text-[#DE350B]"
                          }`}
                        >
                          {log.status}
                        </Badge>
                      </td>
                      <td className="p-3 font-semibold text-[#091E42]">{log.amount}</td>
                      <td className="p-3 text-purple-700 font-semibold">{log.aiRecurring}</td>
                      <td className="p-3 text-[#626F86]">{log.owner}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
