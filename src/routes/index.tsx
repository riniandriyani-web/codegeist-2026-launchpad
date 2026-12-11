import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Activity, ArrowDownRight, ArrowRight, ArrowUpRight, BadgeCheck, Banknote,
  Bell, BookOpen, Bot, BriefcaseBusiness, Check, CheckCheck, CheckCircle2,
  ChevronDown, ChevronRight, CircleHelp, Clock3, Code2, Copy, Cpu, Download,
  ExternalLink, FileCheck2, FileClock, FilePlus2, FileText, Gauge, History,
  Layers, LayoutDashboard, ListChecks, Lock, Mail, Menu, MessageSquare,
  MoreHorizontal, Plus, Printer, RotateCcw, ScanSearch, Search, Send,
  Settings2, ShieldAlert, ShieldCheck, Sparkles, Trash2, TrendingUp, Users,
  X, Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";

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
type JsmStatus = "Draft" | "Sent to JSM Portal" | "Client Approved";
type IntakeMode = "notes" | "jira-thread";

interface Finding {
  id: number;
  title: string;
  category: string;
  status: FindingStatus;
  hours: number;
  creditCost: number;
  monthlyAiCost: number;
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
  jsmStatus?: JsmStatus;
}

const defaultDeliverables: Deliverable[] = [
  { id: "D-01", name: "ERP core configuration", details: "Finance, procurement, and inventory core modules" },
  { id: "D-02", name: "Data migration", details: "Up to 3 source systems · 2 historical years only" },
  { id: "D-03", name: "Standard reporting suite", details: "12 pre-defined operational reports (PDF/HTML)" },
  { id: "D-04", name: "Role-based access control", details: "4 role types · subsidiary-level permissions" },
  { id: "D-05", name: "Integration layer", details: "2 agreed vendor API connections" },
  { id: "D-06", name: "Admin enablement", details: "2 training sessions · handover documentation" },
];

const sampleScenarios: {
  urgent: string;
  api: string;
  aiAgent: string;
  meeting: string;
} = {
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

  // Mode & Atlassian Features
  const [intakeMode, setIntakeMode] = useState<IntakeMode>("jira-thread");
  const [isRovoOpen, setIsRovoOpen] = useState(false);
  const [isManifestOpen, setIsManifestOpen] = useState(false);
  const [rovoMessages, setRovoMessages] = useState<Array<{ sender: "user" | "rovo"; text: string; time: string }>>([
    {
      sender: "rovo",
      text: "Hello! I am @ScopeGuard, your Atlassian Rovo Agent. I monitor contractual boundaries against Confluence SOW v2.4 and track AI Gateway compute consumption across Jira issues.",
      time: "Just now",
    },
  ]);
  const [customRovoQuery, setCustomRovoQuery] = useState("");

  // PM Sign-Off Gate State
  const [signOffModal, setSignOffModal] = useState<{
    isOpen: boolean;
    type: "jira" | "proposal" | "confluence";
    targetItem?: any;
  }>({ isOpen: false, type: "jira" });

  // Proposal State with 2026 Dual Cost Matrix & JSM Status
  const [activeProposal, setActiveProposal] = useState<{
    id: string;
    title: string;
    hours: number;
    creditCost: number;
    monthlyAiCost: number;
    rationale: string;
    jsmStatus: JsmStatus;
  }>({
    id: "CR-0284",
    title: "ERP Bulk Export & Tax Mapping Extension",
    hours: 44,
    creditCost: 1.85,
    monthlyAiCost: 120,
    rationale: "Unplanned bulk export and tax identifier additions outside the SOW v2.4 baseline.",
    jsmStatus: "Sent to JSM Portal",
  });

  // Audit Logs State
  const [auditLogs, setAuditLogs] = useState<AuditRecord[]>([
    { id: "1", date: "Oct 24, 2026", title: "Bulk report export", ref: "CR-0284", status: "Approved CR", amount: "+$4,800", aiRecurring: "+$45/mo", owner: "RL", jsmStatus: "Client Approved" },
    { id: "2", date: "Oct 22, 2026", title: "Subsidiary access rules", ref: "ERP-102", status: "Added to sprint", amount: "$0", aiRecurring: "$0", owner: "JM", jsmStatus: "Client Approved" },
    { id: "3", date: "Oct 18, 2026", title: "Autonomous Jira LLM Summary Agent", ref: "CR-0276", status: "Approved CR", amount: "+$8,250", aiRecurring: "+$180/mo", owner: "RL", jsmStatus: "Client Approved" },
    { id: "4", date: "Oct 15, 2026", title: "Custom invoice branding", ref: "ERP-099", status: "Rejected", amount: "$0", aiRecurring: "$0", owner: "AK", jsmStatus: "Draft" },
    { id: "5", date: "Oct 11, 2026", title: "Vendor API expansion", ref: "CR-0263", status: "Approved CR", amount: "+$3,600", aiRecurring: "$0", owner: "JM", jsmStatus: "Client Approved" },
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
    window.setTimeout(() => setToast(""), 3500);
  };

  // Rule-based Scope & Credit Assessment Engine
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
        rationale: "High AI Gateway token load detected (~450k tokens/day). Will deplete monthly credit quota by >65% unless budgeted as recurring SaaS cost.",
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

    if (lower.includes("api") || lower.includes("vendor") || lower.includes("third-party") || lower.includes("connector") || lower.includes("logistics")) {
      results.push({
        id: nextId++,
        title: "Third-party Vendor & Logistics API Connector",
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
        title: "Data Field & Regional Tax Schema Clarification",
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

  // Cumulative Creep Meter Calculation (against 10% SOW buffer = 400h base)
  const totalUnbilledHours = findings
    .filter(f => f.status === "OUT-OF-SCOPE")
    .reduce((acc, curr) => acc + curr.hours, 0);
  const totalMonthlyAi = findings.reduce((acc, curr) => acc + curr.monthlyAiCost, 0) + 180;
  const creepPercentage = Math.min(100, Math.round(((totalUnbilledHours / 400) * 100) * 10) / 10);
  const isHighRiskCreep = creepPercentage >= 7.0;
  const isCriticalCreep = creepPercentage >= 10.0;

  // Rovo Assistant Handlers
  const handleRovoPrompt = (promptType: "token" | "scope" | "email") => {
    let reply = "";
    if (promptType === "token") {
      reply = `**AI Token Burn Risk Assessment:**\n- Pending AI Gateway request: *Autonomous LLM Jira Summary Agent*\n- Projected Consumption: ~450,000 tokens/day (~$210/mo recurring).\n- Status: **High Risk (Unbilled)**.\n- Recommendation: Do not merge into sprint. Enforce Dual-Cost pricing passing through $210/mo recurring LLM fee directly to client.`;
    } else if (promptType === "scope") {
      reply = `**Cumulative Unbilled Scope Summary:**\n- Out-of-Scope Items: ${findings.filter(f => f.status === "OUT-OF-SCOPE").length} active items detected.\n- Direct Labor Impact: ${totalUnbilledHours} engineering hours (~$${(totalUnbilledHours * hourlyRate).toLocaleString()}).\n- SOW Buffer Usage: **${creepPercentage}% / 10% limit**.\n- Action: Authorize Change Order CR-0284 before continuing development.`;
    } else {
      reply = `**Draft Client Change Request Email:**\n\nSubject: Scope Alignment & Change Proposal for ERP Rollout (${activeProposal.id})\n\nHi Sarah,\n\nFollowing our review against the signed Confluence SOW baseline (${confluenceVersion}), the requested bulk export and AI summary features require an authorized Change Order:\n\n- Engineering Labor: ${activeProposal.hours} hrs ($${(activeProposal.hours * hourlyRate).toLocaleString()} one-time)\n- AI Token Compute: $${activeProposal.monthlyAiCost}/month recurring\n\nPlease review and approve the proposal in our JSM Client Portal to proceed without impacting the target delivery milestone.\n\nBest regards,\nRini Lim (Delivery Lead)`;
    }

    setRovoMessages(prev => [
      ...prev,
      { sender: "user", text: promptType === "token" ? "Check AI token burn risk" : promptType === "scope" ? "Summarize unbilled scope" : "Draft client CR email", time: "Just now" },
      { sender: "rovo", text: reply, time: "Just now" },
    ]);
  };

  const handleCustomRovoSend = () => {
    if (!customRovoQuery.trim()) return;
    const query = customRovoQuery;
    setCustomRovoQuery("");
    setRovoMessages(prev => [
      ...prev,
      { sender: "user", text: query, time: "Just now" },
      {
        sender: "rovo",
        text: `@ScopeGuard Evaluation: Query evaluated against locked Confluence SOW ${confluenceVersion} and active Jira tickets. Current hourly billing baseline is $${hourlyRate}/hr with $${totalProtectedValue.toLocaleString()} in protected margin.`,
        time: "Just now"
      }
    ]);
  };

  // PM Sign-Off Trigger
  const triggerSignOff = (type: "jira" | "proposal" | "confluence", targetItem?: any) => {
    setSignOffModal({ isOpen: true, type, targetItem });
  };

  // Execute Confirmed PM Action
  const executeSignOff = () => {
    const { type, targetItem } = signOffModal;
    setSignOffModal({ isOpen: false, type: "jira" });

    if (type === "jira" && targetItem) {
      const generatedTicket = `ERP-${jiraCounter}`;
      setJiraCounter((prev) => prev + 1);

      setFindings((prev) =>
        prev.map((f) => (f.id === targetItem.id ? { ...f, status: "IN-SCOPE", jiraKey: generatedTicket } : f))
      );

      const newLog: AuditRecord = {
        id: String(Date.now()),
        date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        title: targetItem.title,
        ref: generatedTicket,
        status: "Added to sprint",
        amount: "$0",
        aiRecurring: "$0",
        owner: "RL",
        jsmStatus: "Client Approved",
      };
      setAuditLogs((prev) => [newLog, ...prev]);
      notify(`PM Sign-off Complete: Approved ${generatedTicket} to Jira Backlog`);
    } else if (type === "proposal") {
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
        jsmStatus: activeProposal.jsmStatus,
      };
      setAuditLogs((prev) => [newRecord, ...prev]);
      setConfluenceSynced(false);
      notify(`PM Sign-off Complete: Authorized ${activeProposal.id} (${amountStr})`);
      setView("audit");
    } else if (type === "confluence") {
      const nextVer = `v2.${parseInt(confluenceVersion.replace("v2.", "")) + 1}`;
      setConfluenceVersion(nextVer);
      setConfluenceSynced(true);
      notify(`PM Sign-off Complete: Baseline SOW updated to ${nextVer}`);
    }
  };

  // Generate Paid Change Request
  const handleGenerateCR = (finding: Finding) => {
    const crId = `CR-0${Math.floor(100 + Math.random() * 900)}`;
    setActiveProposal({
      id: crId,
      title: finding.title,
      hours: finding.hours,
      creditCost: finding.creditCost,
      monthlyAiCost: finding.monthlyAiCost,
      rationale: finding.rationale,
      jsmStatus: "Draft",
    });
    setView("proposal");
    notify(`Drafted Change Request ${crId} with Dual-Cost Matrix`);
  };

  // JSM Lifecycle Simulation
  const advanceJsmStatus = () => {
    if (activeProposal.jsmStatus === "Draft") {
      setActiveProposal({ ...activeProposal, jsmStatus: "Sent to JSM Portal" });
      notify("Change Request sent to JSM Client Portal for review");
    } else if (activeProposal.jsmStatus === "Sent to JSM Portal") {
      setActiveProposal({ ...activeProposal, jsmStatus: "Client Approved" });
      notify("Client Stakeholder approved Change Request via JSM Portal!");
    }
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
        <p><strong>JSM Portal Approval:</strong> ${activeProposal.jsmStatus}</p>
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
            <td><strong>${activeProposal.title}</strong><br><small>Evaluated via ScopeGuard AI Heuristic & Atlassian Forge Sentinel</small></td>
            <td>${activeProposal.hours} hrs</td>
            <td>$${(activeProposal.hours * hourlyRate).toLocaleString()}</td>
            <td>${activeProposal.monthlyAiCost > 0 ? `$${activeProposal.monthlyAiCost}/month` : "None"}</td>
            <td><strong>$${(activeProposal.hours * hourlyRate).toLocaleString()}</strong></td>
          </tr>
        </tbody>
      </table>
      <div class="section">
        <h2>Atlassian Ecosystem Verification</h2>
        <p>✓ Automated Jira ticket creation authorized with PM Gate.<br>✓ Confluence SOW amendment scheduled for version bump.<br>✓ Audit hash recorded on immutable Forge Storage ledger.<br>✓ JSM Client Portal approval verified.</p>
      </div>
      <div class="signatures">
        <div class="sig-line">Prepared by (ScopeGuard AI Lead): Rini Lim</div>
        <div class="sig-line">Client Representative Sign-off (JSM): Approved</div>
      </div>
    ` : `
      <div class="header">
        <h1>PROJECT BASELINE & DELIVERABLES SPECIFICATION</h1>
        <p class="sub">Atlassian Confluence Sync Snapshot · ${confluenceVersion}</p>
      </div>
      <div class="meta-box">
        <p><strong>Baseline Version:</strong> ${confluenceVersion}</p>
        <p><strong>Hourly Billing Rate:</strong> $${hourlyRate}/hour</p>
        <p><strong>Security:</strong> Runs on Atlassian • Encrypted Forge Storage</p>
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
    <div className="min-h-screen bg-[#F4F5F7] text-[#172B4D] flex flex-col font-sans relative">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#091E42] text-white px-4 py-2.5 rounded shadow-lg text-xs flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2">
          <BadgeCheck className="h-4 w-4 text-[#36B37E]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Top Navigation Bar */}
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
            {/* Header Widget: Cumulative Creep & AI Token Burn Meter */}
            <div className="hidden lg:flex items-center gap-3 bg-black/20 px-3 py-1.5 rounded border border-white/10 text-xs">
              <div className="flex flex-col">
                <div className="flex items-center justify-between gap-2 text-[10px] text-blue-100">
                  <span>Cumulative Creep Buffer</span>
                  <span className={`font-mono font-bold ${isCriticalCreep ? "text-red-300" : isHighRiskCreep ? "text-amber-300" : "text-emerald-300"}`}>
                    {creepPercentage}% / 10% Limit
                  </span>
                </div>
                <div className="w-36 h-1.5 bg-white/20 rounded-full overflow-hidden mt-1">
                  <div
                    className={`h-full transition-all duration-500 ${
                      isCriticalCreep ? "bg-[#DE350B]" : isHighRiskCreep ? "bg-[#FFAB00]" : "bg-[#36B37E]"
                    }`}
                    style={{ width: `${Math.min(100, (creepPercentage / 10) * 100)}%` }}
                  />
                </div>
              </div>
              <div className="h-5 w-px bg-white/20" />
              <div className="text-[10px] leading-tight text-blue-100">
                <span className="block text-[9px] opacity-80">AI Token Burn</span>
                <span className="font-semibold text-purple-200">${totalMonthlyAi}/mo</span>
              </div>
            </div>

            {/* Rovo Agent Drawer Trigger */}
            <Button
              size="sm"
              onClick={() => setIsRovoOpen(true)}
              className="h-8 text-xs bg-purple-600 hover:bg-purple-700 text-white border-none font-medium flex items-center gap-1.5 shadow-sm"
            >
              <Bot className="h-3.5 w-3.5" />
              <span>Ask @ScopeGuard</span>
              <span className="text-[9px] bg-purple-800/80 px-1 py-0.2 rounded font-mono">Rovo</span>
            </Button>

            {/* Confluence Version */}
            <div className="hidden sm:flex items-center gap-2 text-[11px] bg-white/10 px-2.5 py-1 rounded text-blue-100">
              <Cpu className="h-3.5 w-3.5 text-[#36B37E]" />
              <span>SOW: <strong>{confluenceVersion}</strong></span>
              {!confluenceSynced && (
                <span className="text-amber-300 font-bold animate-pulse">● Unsynced</span>
              )}
            </div>

            {/* Export PDF Button */}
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
            <button
              onClick={() => setIsManifestOpen(true)}
              className="text-[#0052CC] hover:underline font-mono text-[11px] flex items-center gap-1 cursor-pointer"
            >
              <Code2 className="h-3 w-3" />
              Forge manifest.yml
            </button>
            <span className="text-[#DFE1E6]">|</span>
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
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-bold text-[#091E42] flex items-center gap-2">
                    <ScanSearch className="h-4 w-4 text-[#0052CC]" />
                    Scope Intake Engine
                  </h2>
                  <Badge variant="outline" className="text-[10px] text-[#626F86]">
                    Jira Issue Panel
                  </Badge>
                </div>

                {/* Workspace Toggle: Meeting Notes vs Live Jira Issue Thread */}
                <div className="flex p-1 bg-[#F4F5F7] rounded-md mb-3 border border-[#DFE1E6]">
                  <button
                    onClick={() => setIntakeMode("jira-thread")}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      intakeMode === "jira-thread"
                        ? "bg-white text-[#0052CC] shadow-xs"
                        : "text-[#626F86] hover:text-[#091E42]"
                    }`}
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    Live Jira Issue (ERP-102)
                  </button>
                  <button
                    onClick={() => setIntakeMode("notes")}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      intakeMode === "notes"
                        ? "bg-white text-[#0052CC] shadow-xs"
                        : "text-[#626F86] hover:text-[#091E42]"
                    }`}
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Meeting Notes Input
                  </button>
                </div>

                {intakeMode === "jira-thread" ? (
                  /* Realistic Jira Issue Thread */
                  <div className="space-y-2.5">
                    <div className="bg-[#FAFBFC] border border-[#EBECF0] p-2.5 rounded text-xs">
                      <div className="flex items-center justify-between text-[11px] text-[#626F86] mb-1">
                        <span className="font-mono font-bold text-[#0052CC]">ERP-102</span>
                        <Badge className="bg-blue-100 text-[#0052CC] text-[9px] hover:bg-blue-100">IN PROGRESS</Badge>
                      </div>
                      <h4 className="font-bold text-xs text-[#091E42]">Subsidiary Rollout & Financial Reporting</h4>
                      <p className="text-[11px] text-[#626F86]">Assignee: Rini Lim · Reporter: Sarah Jenkins (Client VP)</p>
                    </div>

                    {/* Jira Comment 1 */}
                    <div className="bg-white border border-[#DFE1E6] rounded-md p-3 shadow-2xs text-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold">SJ</div>
                          <span className="font-semibold text-[#091E42]">Sarah Jenkins (Client VP)</span>
                        </div>
                        <span className="text-[10px] text-[#626F86]">2 hours ago</span>
                      </div>
                      <p className="text-[11px] text-[#44546F] leading-relaxed">
                        "Hi team, during yesterday's steerco, our leadership agreed we also need a real-time CSV/Excel bulk export for all subsidiary branches with regional tax identifier schemas. This needs to go live with the current release without expanding budget!"
                      </p>
                      <div className="flex items-center justify-end pt-1">
                        <Button
                          size="sm"
                          onClick={() => {
                            setNotes("Sarah Jenkins: Hi team, we need a real-time CSV/Excel bulk export for all subsidiary branches with regional tax identifier schemas.");
                            analyzeInput("Sarah Jenkins: Hi team, we need a real-time CSV/Excel bulk export for all subsidiary branches with regional tax identifier schemas.");
                          }}
                          className="h-6 text-[11px] bg-[#0052CC] hover:bg-[#0047B3] text-white flex items-center gap-1"
                        >
                          <Sparkles className="h-3 w-3 text-amber-300" />
                          Audit Comment with ScopeGuard
                        </Button>
                      </div>
                    </div>

                    {/* Jira Comment 2 */}
                    <div className="bg-white border border-[#DFE1E6] rounded-md p-3 shadow-2xs text-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center text-[10px] font-bold">SJ</div>
                          <span className="font-semibold text-[#091E42]">Sarah Jenkins (Client VP)</span>
                        </div>
                        <span className="text-[10px] text-[#626F86]">35 mins ago</span>
                      </div>
                      <p className="text-[11px] text-[#44546F] leading-relaxed">
                        "Also, we want an autonomous LLM summary agent running on every Jira issue comment to summarize daily progress automatically for 1,000 monthly tickets."
                      </p>
                      <div className="flex items-center justify-end pt-1">
                        <Button
                          size="sm"
                          onClick={() => {
                            setNotes("Sarah Jenkins: autonomous LLM summary agent running on every Jira issue comment with high token calls.");
                            analyzeInput("Sarah Jenkins: autonomous LLM summary agent running on every Jira issue comment with high token calls.");
                          }}
                          className="h-6 text-[11px] bg-purple-700 hover:bg-purple-800 text-white flex items-center gap-1"
                        >
                          <Cpu className="h-3 w-3 text-amber-300" />
                          Audit LLM Token Impact
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Standard Notes Input */
                  <div>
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
                          onClick={() => {
                            setNotes(sampleScenarios.urgent);
                            analyzeInput(sampleScenarios.urgent);
                          }}
                          className="text-[10px] bg-[#F4F5F7] hover:bg-[#EBECF0] text-[#091E42] px-2 py-1 rounded border border-[#DFE1E6]"
                        >
                          Export & Tax (Urgent)
                        </button>
                        <button
                          onClick={() => {
                            setNotes(sampleScenarios.aiAgent);
                            analyzeInput(sampleScenarios.aiAgent);
                          }}
                          className="text-[10px] bg-purple-50 hover:bg-purple-100 text-purple-700 px-2 py-1 rounded border border-purple-200 font-semibold"
                        >
                          ★ 2026 AI Agent Token
                        </button>
                        <button
                          onClick={() => {
                            setNotes(sampleScenarios.api);
                            analyzeInput(sampleScenarios.api);
                          }}
                          className="text-[10px] bg-[#F4F5F7] hover:bg-[#EBECF0] text-[#091E42] px-2 py-1 rounded border border-[#DFE1E6]"
                        >
                          3rd-Party API
                        </button>
                      </div>
                    </div>

                    <Textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={6}
                      className="w-full text-xs font-mono p-3 rounded border-[#DFE1E6] focus:border-[#0052CC] focus:ring-1 focus:ring-[#0052CC] bg-[#FAFBFC]"
                      placeholder="Paste client notes or Jira ticket conversation here..."
                    />
                  </div>
                )}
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

                    {/* Action Separation: OUT-OF-SCOPE enforces Paid Change Request primary CTA */}
                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#F4F5F7]">
                      {isOutOfScope ? (
                        <>
                          <span className="text-[10px] text-[#DE350B] font-semibold mr-auto flex items-center gap-1">
                            <ShieldAlert className="h-3.5 w-3.5" />
                            Unbilled Scope Creep Detected
                          </span>
                          <Button
                            size="sm"
                            onClick={() => handleGenerateCR(item)}
                            className="bg-[#DE350B] hover:bg-[#BF2600] text-white text-xs font-semibold h-7 px-3 shadow-xs"
                          >
                            Generate Paid Change Request
                          </Button>
                        </>
                      ) : isClarify ? (
                        <>
                          <span className="text-[10px] text-[#FFAB00] font-semibold mr-auto">
                            Requires Contractual Clarification
                          </span>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleGenerateCR(item)}
                            className="text-xs h-7 border-[#FFAB00] text-[#172B4D] hover:bg-amber-50"
                          >
                            Draft Clarification Notice
                          </Button>
                        </>
                      ) : (
                        <>
                          <span className="text-[10px] text-[#006644] font-semibold mr-auto">
                            ✓ Matches Deliverable D-04
                          </span>
                          {!item.jiraKey ? (
                            <Button
                              size="sm"
                              onClick={() => triggerSignOff("jira", item)}
                              className="bg-[#0052CC] hover:bg-[#0047B3] text-white text-xs h-7 px-3 font-semibold shadow-xs"
                            >
                              Approve to Jira Backlog
                            </Button>
                          ) : (
                            <Badge className="bg-[#E3FCEF] text-[#006644] text-[10px]">
                              Synced to Jira ({item.jiraKey})
                            </Badge>
                          )}
                        </>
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
                  <Badge
                    className={`text-[10px] ${
                      activeProposal.jsmStatus === "Client Approved"
                        ? "bg-[#E3FCEF] text-[#006644]"
                        : activeProposal.jsmStatus === "Sent to JSM Portal"
                        ? "bg-blue-100 text-[#0052CC]"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    JSM Portal: {activeProposal.jsmStatus}
                  </Badge>
                </div>
                <p className="text-xs text-[#626F86]">
                  Dual-cost quote for out-of-scope work prepared for client sign-off.
                </p>
              </div>

              <div className="flex items-center gap-2">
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
            </div>

            <div className="space-y-4">
              {/* JSM Client Portal Simulation Banner */}
              <div className="bg-[#FAFBFC] border border-[#DFE1E6] rounded p-3 text-xs flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-[#0052CC]" />
                  <span>
                    <strong>Jira Service Management (JSM) Client Portal:</strong> {activeProposal.jsmStatus}
                  </span>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={advanceJsmStatus}
                  className="h-7 text-xs border-[#0052CC] text-[#0052CC] hover:bg-blue-50"
                >
                  {activeProposal.jsmStatus === "Draft"
                    ? "Send to JSM Portal"
                    : activeProposal.jsmStatus === "Sent to JSM Portal"
                    ? "Simulate Client Sign-off"
                    : "✓ Client Approved"}
                </Button>
              </div>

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
                    onClick={() => triggerSignOff("proposal")}
                    className="bg-[#0052CC] hover:bg-[#0047B3] text-white text-xs font-semibold px-4"
                  >
                    Authorize Change Order (PM Gate)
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
                  <Badge variant="outline" className="text-[10px] text-[#626F86]">
                    Runs on Atlassian • Encrypted Forge Storage
                  </Badge>
                </div>
                <p className="text-xs text-[#626F86]">
                  Contractual deliverables defining the boundary for automated Jira scope detection.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  onClick={() => triggerSignOff("confluence")}
                  className="bg-[#0052CC] hover:bg-[#0047B3] text-white text-xs flex items-center gap-1.5"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Bump Confluence SOW Version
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
                    <th className="p-3">JSM Portal</th>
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
                      <td className="p-3">
                        <Badge variant="outline" className="text-[9px] text-[#626F86]">
                          {log.jsmStatus || "Verified"}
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

      {/* Rovo Agent Quick-Check Drawer (@ScopeGuard) */}
      {isRovoOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-[#DFE1E6] animate-in slide-in-from-right duration-300">
            {/* Drawer Header */}
            <div className="bg-[#0052CC] text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                  <Bot className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-sm flex items-center gap-1.5">
                    @ScopeGuard
                    <span className="text-[10px] bg-purple-500 text-white px-1.5 py-0.2 rounded font-mono">
                      Rovo Agent
                    </span>
                  </h3>
                  <p className="text-[11px] text-blue-100">Atlassian Intelligence Sentinel</p>
                </div>
              </div>
              <button
                onClick={() => setIsRovoOpen(false)}
                className="text-white/80 hover:text-white p-1 rounded hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Quick Prompt Chips */}
            <div className="p-3 bg-[#FAFBFC] border-b border-[#DFE1E6]">
              <span className="text-[10px] font-bold text-[#626F86] uppercase tracking-wider block mb-2">
                1-Click SOW Intelligence Checks
              </span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => handleRovoPrompt("token")}
                  className="text-xs bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 px-2.5 py-1 rounded font-medium flex items-center gap-1 cursor-pointer"
                >
                  <Cpu className="h-3 w-3" />
                  Check AI token burn risk
                </button>
                <button
                  onClick={() => handleRovoPrompt("scope")}
                  className="text-xs bg-blue-50 hover:bg-blue-100 text-[#0052CC] border border-blue-200 px-2.5 py-1 rounded font-medium flex items-center gap-1 cursor-pointer"
                >
                  <ScanSearch className="h-3 w-3" />
                  Summarize unbilled scope
                </button>
                <button
                  onClick={() => handleRovoPrompt("email")}
                  className="text-xs bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded font-medium flex items-center gap-1 cursor-pointer"
                >
                  <Mail className="h-3 w-3" />
                  Draft client CR email
                </button>
              </div>
            </div>

            {/* Message Thread */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 text-xs">
              {rovoMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[85%] p-3 rounded-lg leading-relaxed whitespace-pre-wrap ${
                      msg.sender === "user"
                        ? "bg-[#0052CC] text-white rounded-br-xs"
                        : "bg-[#F4F5F7] text-[#091E42] border border-[#DFE1E6] rounded-bl-xs"
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="text-[10px] text-[#626F86] mt-1 px-1">{msg.time}</span>
                </div>
              ))}
            </div>

            {/* Input Bar */}
            <div className="p-3 border-t border-[#DFE1E6] bg-white flex items-center gap-2">
              <Input
                value={customRovoQuery}
                onChange={(e) => setCustomRovoQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleCustomRovoSend()}
                placeholder="Ask @ScopeGuard anything about SOW boundaries..."
                className="text-xs"
              />
              <Button
                size="sm"
                onClick={handleCustomRovoSend}
                className="bg-[#0052CC] hover:bg-[#0047B3] text-white h-9 px-3"
              >
                <Send className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Human-in-the-Loop PM Sign-Off Gate Modal */}
      {signOffModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-lg shadow-2xl max-w-md w-full border border-[#DFE1E6] p-5 space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                <Lock className="h-5 w-5 text-amber-700" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-[#091E42]">
                  PM Sign-Off Required — Contractual Boundary Gate
                </h3>
                <p className="text-xs text-[#626F86] mt-1">
                  ScopeGuard AI enforces human-in-the-loop governance before altering contractual SOW state or Jira backlogs.
                </p>
              </div>
            </div>

            <div className="bg-[#F4F5F7] border border-[#DFE1E6] p-3 rounded text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-[#626F86]">Action Target:</span>
                <span className="font-semibold text-[#091E42]">
                  {signOffModal.type === "jira"
                    ? `Allocate to Jira Sprint (ERP-${jiraCounter})`
                    : signOffModal.type === "proposal"
                    ? `Authorize Change Order (${activeProposal.id})`
                    : `Bump Confluence SOW (v2.4 -> v2.5)`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#626F86]">Authorized By:</span>
                <span className="font-semibold text-[#091E42]">Rini Lim (Delivery PM)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#626F86]">Confluence Baseline:</span>
                <span className="font-semibold text-[#0052CC]">{confluenceVersion}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#DFE1E6]">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSignOffModal({ isOpen: false, type: "jira" })}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={executeSignOff}
                className="bg-[#0052CC] hover:bg-[#0047B3] text-white text-xs font-semibold px-4"
              >
                Confirm & Sync to Atlassian
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Forge Manifest Preview Modal */}
      {isManifestOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-[#091E42] text-white rounded-lg shadow-2xl max-w-xl w-full border border-white/10 p-5 space-y-3 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Code2 className="h-4 w-4 text-emerald-400" />
                <h3 className="font-bold text-sm text-white">manifest.yml (Atlassian Forge Cloud)</h3>
              </div>
              <button
                onClick={() => setIsManifestOpen(false)}
                className="text-white/60 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <pre className="text-[11px] font-mono bg-black/40 p-3 rounded border border-white/10 overflow-x-auto text-emerald-300 leading-relaxed">
{`modules:
  jira:issuePanel:
    - key: scopeguard-panel
      title: ScopeGuard AI Sentinel
      icon: https://scopeguard.app/icon.png
      function: main
  rovo:agent:
    - key: scopeguard-rovo-agent
      name: ScopeGuard
      description: Autonomous Scope & LLM Token Budget Governance
      prompt: system-prompt-sow.txt
  confluence:contentAction:
    - key: scopeguard-sow-sync
      title: Sync Baseline to Confluence SOW
permissions:
  scopes:
    - read:jira-work
    - write:jira-work
    - read:confluence-space
    - write:confluence-props
    - storage:app`}
            </pre>
            <div className="flex justify-between items-center text-[10px] text-white/60 pt-1">
              <span>Encrypted Storage: Atlassian Forge Hosted App Data</span>
              <Button
                size="sm"
                onClick={() => {
                  navigator.clipboard.writeText("manifest.yml copied");
                  notify("Forge manifest.yml copied to clipboard");
                }}
                className="h-6 text-[10px] bg-white/10 hover:bg-white/20 text-white"
              >
                Copy Manifest
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
