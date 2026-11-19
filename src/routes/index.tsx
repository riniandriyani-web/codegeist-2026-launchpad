import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Activity, ArrowDownRight, ArrowRight, ArrowUpRight, BadgeCheck, Banknote,
  Bell, BookOpen, BriefcaseBusiness, Check, CheckCheck, ChevronDown, CircleHelp,
  Clock3, Copy, FileCheck2, FileClock, FilePlus2, FileText, Gauge, History,
  LayoutDashboard, ListChecks, Menu, MoreHorizontal, Plus, ScanSearch, Search,
  Send, Settings2, ShieldAlert, ShieldCheck, Sparkles, TrendingUp, Users, X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ScopeGuard AI — Scope & Margin Control" },
      { name: "description", content: "Protect project margins with clear scope reviews, change proposals, and audit history." },
      { property: "og:title", content: "ScopeGuard AI — Scope & Margin Control" },
      { property: "og:description", content: "A scope governance workspace for professional services teams." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ScopeGuardApp,
});

type View = "analyzer" | "proposal" | "baseline" | "audit";
type FindingStatus = "IN-SCOPE" | "OUT-OF-SCOPE" | "NEEDS CLARIFICATION";
type Finding = { id: number; title: string; category: string; status: FindingStatus; hours: number; rationale: string; action: string };

const sampleNotes = "Following our steering meeting, we'd like to add a one-click bulk export for all subsidiary reports. Please include Excel and CSV formats, plus a new custom field for regional tax identifiers. Ideally, this can ship in the current sprint alongside the agreed ERP rollout.";
const sampleScenarios: Record<string, string> = {
  urgent: "Following our steering meeting, we'd like to add a one-click bulk export for all subsidiary reports. Please include Excel and CSV formats, plus a new custom field for regional tax identifiers. Ideally, this can ship in the current sprint alongside the agreed ERP rollout.",
  api: "Can your team update the integration to support our new vendor API? The documentation is still being finalized, but the change should be backward compatible. We'd like this included in the original delivery timeline.",
  meeting: "Client asked for a new approvals dashboard for department heads. They also requested role-based access for regional managers and want to confirm whether scheduled report delivery is part of the original agreement.",
};
const initialFindings: Finding[] = [
  { id: 1, title: "Bulk report export", category: "Reporting · Feature request", status: "OUT-OF-SCOPE", hours: 32, rationale: "The SOW includes standard report viewing. Bulk exports are not listed in the approved reporting deliverables.", action: "Create paid change request" },
  { id: 2, title: "Regional tax identifier field", category: "Data model · Custom field", status: "NEEDS CLARIFICATION", hours: 12, rationale: "Custom fields may affect the agreed ERP data model. Confirm whether tax identifiers exist in the source-system mapping.", action: "Ask for clarification" },
  { id: 3, title: "Subsidiary report access", category: "Access control · Configuration", status: "IN-SCOPE", hours: 6, rationale: "The baseline includes subsidiary-level reporting permissions. This request maps to existing access-control work.", action: "Approve to backlog" },
];

const navItems: { id: View; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "analyzer", label: "Scope analyzer", icon: ScanSearch },
  { id: "proposal", label: "Change proposals", icon: FilePlus2 },
  { id: "baseline", label: "Project baseline", icon: BookOpen },
  { id: "audit", label: "Margin & audit log", icon: History },
];

function ScopeGuardApp() {
  const [view, setView] = useState<View>("analyzer");
  const [notes, setNotes] = useState(sampleNotes);
  const [findings, setFindings] = useState(initialFindings);
  const [audited, setAudited] = useState(true);
  const [auditCount, setAuditCount] = useState(12);
  const [toast, setToast] = useState("");
  const [proposalCopied, setProposalCopied] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2800);
  };

  const selectScenario = (scenario: string) => {
    setNotes(sampleScenarios[scenario] ?? sampleNotes);
    setAudited(false);
  };

  const runAudit = () => {
    setFindings(initialFindings);
    setAudited(true);
    setAuditCount((count) => count + 1);
    notify("Sample scope review complete");
  };

  const takeAction = (findingId: number, next: "IN-SCOPE" | "OUT-OF-SCOPE", message: string) => {
    setFindings((items) => items.map((item) => item.id === findingId ? { ...item, status: next } : item));
    notify(message);
  };

  const copyProposal = async () => {
    const proposal = "CHANGE REQUEST · ERP REPORTING EXTENSION\nBulk report export — 32 hours — $4,800\nRegional tax identifier field — 12 hours — $1,800\nTotal: 44 hours · $6,600 · +1 sprint";
    try {
      await navigator.clipboard.writeText(proposal);
      setProposalCopied(true);
      notify("Proposal copied to clipboard");
    } catch {
      notify("Proposal ready to copy");
    }
  };

  const exportProposal = () => {
    const content = "CHANGE REQUEST · ERP REPORTING EXTENSION\n\nPrepared for: Q4 Enterprise ERP Rollout\n\nITEMIZED CHANGE\nBulk report export              32 h     $4,800\nRegional tax identifier field  12 h     $1,800\n\nTotal                          44 h     $6,600\nTimeline impact: +1 sprint\n\nThis proposal is a sample for review.";
    const file = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "scopeguard-change-proposal.txt";
    link.click();
    URL.revokeObjectURL(url);
    notify("Proposal downloaded");
  };

  return (
    <div className="app-frame min-h-screen bg-background text-foreground">
      <aside className={`sidebar-shell ${mobileNavOpen ? "sidebar-open" : ""}`}>
        <div className="brand-row">
          <div className="brand-mark"><ShieldCheck size={19} strokeWidth={2.2} /></div>
          <div><div className="brand-name">ScopeGuard<span> AI</span></div><div className="brand-caption">SCOPE GOVERNANCE</div></div>
          <Button size="icon" variant="ghost" className="sidebar-dismiss" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)}><X /></Button>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <button className="workspace-switch" onClick={() => notify("Only the Q4 ERP demo workspace is available") }>
          <span className="workspace-avatar">Q4</span><span className="workspace-name"><strong>Q4 Enterprise ERP</strong><small>Enterprise rollout</small></span><ChevronDown size={15} />
        </button>
        <div className="nav-label">PROJECT TOOLS</div>
        <nav className="side-navigation" aria-label="Main navigation">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => { setView(id); setMobileNavOpen(false); }} className={`nav-item ${view === id ? "nav-item-active" : ""}`} aria-current={view === id ? "page" : undefined}>
              <Icon size={17} strokeWidth={1.8} /><span>{label}</span>{id === "proposal" && <span className="nav-count">2</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-baseline"><div className="sidebar-baseline-top"><span>BASELINE BUDGET</span><span>67%</span></div><div className="budget-track"><span /></div><div className="sidebar-baseline-bottom"><span>$30,240 used</span><span>$45,000</span></div></div>
          <button className="nav-item sidebar-settings" onClick={() => notify("Workspace settings are a prototype view") }><Settings2 size={17} /><span>Settings</span></button>
          <div className="profile-row"><div className="profile-avatar">RL</div><div className="profile-name"><strong>Rini Lim</strong><small>Workspace admin</small></div><MoreHorizontal size={18} /></div>
        </div>
      </aside>
      {mobileNavOpen && <button className="mobile-scrim" aria-label="Close menu" onClick={() => setMobileNavOpen(false)} />}
      <main className="main-shell">
        <header className="topbar">
          <div className="topbar-left"><Button size="icon" variant="ghost" className="mobile-menu" aria-label="Open navigation" onClick={() => setMobileNavOpen(true)}><Menu /></Button><span className="breadcrumb-muted">Projects</span><span className="breadcrumb-divider">/</span><span className="breadcrumb-current">Q4 Enterprise ERP Rollout</span></div>
          <div className="topbar-right"><div className="connection-pill"><span className="connection-dot" /> Demo workspace</div><Button size="icon" variant="ghost" aria-label="Notifications" onClick={() => notify("You're all caught up")}><Bell size={18} /></Button><div className="topbar-avatar">RL</div></div>
        </header>
        <div className="page-content">
          <div className="page-heading">
            <div className="page-title-group"><div className="eyebrow"><span className="eyebrow-line" /> DELIVERY GOVERNANCE <span className="eyebrow-separator">/</span> Q4 2026</div><h1>{view === "analyzer" ? "Scope analyzer" : view === "proposal" ? "Change proposals" : view === "baseline" ? "Project baseline" : "Margin & audit log"}</h1><p>{view === "analyzer" ? "Catch scope drift before it impacts your margins." : view === "proposal" ? "Turn out-of-scope work into clear, client-ready proposals." : view === "baseline" ? "The approved scope, rates, and boundaries behind every review." : "A clear record of decisions and protected project value."}</p></div>
            <Button variant="outline" className="help-button" onClick={() => notify("ScopeGuard AI prototype · Demo data only")}><CircleHelp size={16} /> Help center</Button>
          </div>

          <div className="project-strip">
            <div className="project-info"><div className="project-symbol"><BriefcaseBusiness size={17} /></div><div><div className="project-title">Q4 Enterprise ERP Rollout <ChevronDown size={14} /></div><div className="project-subtitle">Acme Corporation <span>·</span> Updated 14 min ago</div></div></div>
            <div className="project-meta"><div className="meta-item"><span className="meta-label">BASELINE BUDGET</span><strong>$45,000 <span>/ 300h</span></strong></div><div className="meta-divider" /><div className="meta-item health-meta"><span className="meta-label">SCOPE HEALTH</span><strong><span className="health-dot" />78% <span className="health-trend"><ArrowUpRight size={13} /> 4%</span></strong></div></div>
          </div>

          {view === "analyzer" && <AnalyzerView notes={notes} setNotes={setNotes} audited={audited} findings={findings} onAudit={runAudit} onScenario={selectScenario} onAction={takeAction} onProposal={() => setView("proposal")} />}
          {view === "proposal" && <ProposalView copied={proposalCopied} onCopy={copyProposal} onExport={exportProposal} />}
          {view === "baseline" && <BaselineView />}
          {view === "audit" && <AuditView auditCount={auditCount} onNotify={notify} />}

          <footer className="page-footer"><span><span className="footer-status-dot" /> All changes saved</span><span>ScopeGuard AI <span className="footer-dot">·</span> Prototype v0.9.4</span></footer>
        </div>
      </main>
      {toast && <div className="toast-message" role="status"><Check size={16} />{toast}</div>}
    </div>
  );
}

function AnalyzerView({ notes, setNotes, audited, findings, onAudit, onScenario, onAction, onProposal }: {
  notes: string; setNotes: (value: string) => void; audited: boolean; findings: Finding[];
  onAudit: () => void; onScenario: (value: string) => void;
  onAction: (id: number, next: "IN-SCOPE" | "OUT-OF-SCOPE", message: string) => void; onProposal: () => void;
}) {
  const outCount = findings.filter((item) => item.status === "OUT-OF-SCOPE").length;
  return <>
    <div className="section-toolbar"><div className="section-label"><span className="live-indicator" /> INTAKE REVIEW <span className="section-id">SG-0284</span></div><div className="toolbar-actions"><span className="reviewed-by"><div className="mini-avatar">RL</div> Reviewed by you</span><Button size="icon" variant="ghost" aria-label="More review options"><MoreHorizontal size={18} /></Button></div></div>
    <section className="analyzer-grid">
      <div className="intake-panel">
        <div className="panel-head"><div className="panel-title-wrap"><div className="panel-icon intake-icon"><FileText size={17} /></div><div><h2>Client request</h2><p>Paste meeting notes or a new request to review.</p></div></div><Select defaultValue="urgent" onValueChange={onScenario}><SelectTrigger className="scenario-select"><SelectValue placeholder="Load sample" /></SelectTrigger><SelectContent><SelectItem value="urgent">Urgent feature request</SelectItem><SelectItem value="api">Unclear API change</SelectItem><SelectItem value="meeting">Meeting notes</SelectItem></SelectContent></Select></div>
        <div className="note-editor-wrap"><div className="note-editor-top"><span>MEETING NOTES <span className="editor-dot">·</span> OCT 24, 2026</span><Button size="icon" variant="ghost" aria-label="More note options" className="editor-menu"><MoreHorizontal size={17} /></Button></div><Textarea className="note-editor" aria-label="Client meeting notes" value={notes} onChange={(event) => setNotes(event.target.value)} /><div className="editor-footer"><span><CheckCheck size={14} /> {notes.trim().split(/\s+/).filter(Boolean).length} words</span><span>Autosaved</span></div></div>
        <div className="baseline-reference"><ShieldCheck size={16} /><div><strong>Compared against approved baseline</strong><span>ERP Rollout SOW <span>·</span> v2.4 <span>·</span> Approved Sep 12, 2026</span></div><ArrowRight size={15} /></div>
        <Button onClick={onAudit} className="audit-button"><Sparkles size={16} /> Run AI scope & margin audit <ArrowRight size={16} /></Button>
        <div className="audit-footnote"><span className="secure-mark"><ShieldCheck size={13} /></span> Your client data stays within this workspace.</div>
      </div>

      <div className="results-panel">
        <div className="results-head"><div><div className="result-title-row"><h2>Audit results</h2><Badge className="demo-badge">DEMO ANALYSIS</Badge></div><p>{audited ? "3 request items reviewed against your project baseline." : "Notes updated. Run an audit to refresh the findings."}</p></div><Button size="icon" variant="ghost" aria-label="Audit details" onClick={() => {}}><MoreHorizontal size={18} /></Button></div>
        <div className="metrics-grid"><MetricCard icon={ListChecks} label="IN-SCOPE ITEMS" value={String(findings.filter((item) => item.status === "IN-SCOPE").length).padStart(2, "0")} subtext="Ready for backlog" tone="green" /><MetricCard icon={ShieldAlert} label="BUDGET RISK" value={String(outCount).padStart(2, "0")} subtext="Out-of-scope alerts" tone="red" /><MetricCard icon={Banknote} label="HOURS PROTECTED" value="44h" subtext="$6,600 unbilled work" tone="blue" /></div>
        <div className="queue-heading"><div><h3>Actionable queue <span>{findings.length}</span></h3><p>Review each item before it reaches your sprint.</p></div><Button variant="outline" size="sm" onClick={onProposal}><FilePlus2 size={14} /> Build change request</Button></div>
        <div className="findings-list">{findings.map((item) => <FindingCard key={item.id} finding={item} onAction={onAction} onProposal={onProposal} />)}</div>
        <button className="queue-more" onClick={onProposal}><span>View all audit details</span><ArrowRight size={14} /></button>
      </div>
    </section>
    <div className="lower-insights"><div className="insight-item"><div className="insight-icon green-icon"><TrendingUp size={17} /></div><div><span>PROJECTED MARGIN</span><strong>32.4% <span className="positive-change"><ArrowUpRight size={12} /> 2.1%</span></strong></div></div><div className="insight-divider" /><div className="insight-item"><div className="insight-icon blue-icon"><Clock3 size={17} /></div><div><span>REMAINING CAPACITY</span><strong>97 <small>hours</small></strong></div></div><div className="insight-divider" /><button className="insight-link" onClick={onProposal}><div className="insight-icon amber-icon"><FileClock size={17} /></div><span><strong>2 change requests</strong><small>Awaiting client approval</small></span><ArrowRight size={15} /></button><span className="insight-disclaimer">Illustrative sample data <span>·</span> AI analysis is simulated</span></div>
  </>;
}

function MetricCard({ icon: Icon, label, value, subtext, tone }: { icon: typeof ListChecks; label: string; value: string; subtext: string; tone: string }) {
  return <div className="metric-card"><div className={`metric-icon ${tone}`}><Icon size={15} /></div><span className="metric-label">{label}</span><div className="metric-value">{value}</div><div className="metric-subtext">{subtext}</div></div>;
}

function FindingCard({ finding, onAction, onProposal }: { finding: Finding; onAction: (id: number, next: "IN-SCOPE" | "OUT-OF-SCOPE", message: string) => void; onProposal: () => void }) {
  const statusClass = finding.status === "IN-SCOPE" ? "status-in" : finding.status === "OUT-OF-SCOPE" ? "status-out" : "status-clarify";
  const ActionIcon = finding.status === "OUT-OF-SCOPE" ? FilePlus2 : Send;
  return <article className={`finding-card ${finding.status === "OUT-OF-SCOPE" ? "finding-risk" : ""}`}>
    <div className="finding-top"><div className="finding-heading"><span className={`finding-marker ${statusClass}`} /> <h4>{finding.title}</h4></div><Badge className={`status-badge ${statusClass}`}>{finding.status}</Badge></div>
    <div className="finding-category">{finding.category}</div>
    <div className="finding-impact"><span><Clock3 size={13} /> {finding.hours} estimated hours</span><span className="impact-dot" /><span className={finding.status === "OUT-OF-SCOPE" ? "risk-cost" : ""}>${(finding.hours * 150).toLocaleString()} impact</span><span className="finding-impact-note">at $150/hr</span></div>
    <div className="finding-rationale"><Sparkles size={13} /><span>{finding.rationale}</span></div>
    <div className="finding-actions">{finding.status === "IN-SCOPE" ? <><Button size="sm" variant="outline" className="action-approved" onClick={() => onAction(finding.id, "IN-SCOPE", "Added to Jira backlog · demo action")}><Check size={14} /> Approve to backlog</Button><Button size="sm" variant="ghost" onClick={onProposal}><FilePlus2 size={14} /> Create change request</Button></> : <><Button size="sm" className={finding.status === "OUT-OF-SCOPE" ? "action-cr" : "action-clarify"} onClick={() => finding.status === "OUT-OF-SCOPE" ? onProposal() : onAction(finding.id, "IN-SCOPE", "Clarification noted · demo action")}><ActionIcon size={14} /> {finding.status === "OUT-OF-SCOPE" ? "Generate paid change request" : "Request clarification"}</Button><Button size="sm" variant="ghost" onClick={() => onAction(finding.id, "IN-SCOPE", "Approved to backlog · demo action")}><Check size={14} /> Approve to backlog</Button></>}</div>
  </article>;
}

function ProposalView({ copied, onCopy, onExport }: { copied: boolean; onCopy: () => void; onExport: () => void }) {
  return <div className="content-view proposal-view"><div className="view-toolbar"><div><div className="section-label"><span className="live-indicator" /> CLIENT-FACING DOCUMENT <span className="section-id">DRAFT · CR-0284</span></div></div><div className="view-toolbar-buttons"><Button variant="outline" onClick={onCopy}><Copy size={15} /> {copied ? "Copied" : "Copy proposal"}</Button><Button className="audit-button compact-button" onClick={onExport}><FileText size={15} /> Export proposal</Button></div></div>
    <div className="proposal-layout"><div className="proposal-document"><div className="document-topline"><div className="document-brand"><div className="brand-mark small-mark"><ShieldCheck size={16} /></div><span>SCOPEGUARD <b>·</b> CHANGE ORDER</span></div><Badge className="proposal-status">DRAFT PROPOSAL</Badge></div><div className="document-title"><span>CHANGE REQUEST · CR-0284</span><h2>ERP Reporting Extension</h2><p>Prepared for Acme Corporation <span>·</span> October 24, 2026</p></div><div className="document-rule"/><div className="document-copy"><h3>Overview</h3><p>This proposal outlines additional work requested beyond the approved Q4 Enterprise ERP Rollout statement of work. Approval authorizes the team to schedule the changes below.</p></div><div className="proposal-table"><div className="proposal-table-head"><span>ADDITIONAL DELIVERABLE</span><span>HOURS</span><span>AMOUNT</span></div><div className="proposal-row"><div><strong>Bulk report export</strong><small>Excel & CSV formats for subsidiary reports</small></div><span>32h</span><strong>$4,800</strong></div><div className="proposal-row"><div><strong>Regional tax identifier field</strong><small>New custom field and data validation</small></div><span>12h</span><strong>$1,800</strong></div></div><div className="proposal-totals"><div><span>Additional effort</span><strong>44 hours</strong></div><div><span>Blended hourly rate</span><strong>$150 / hour</strong></div><div className="proposal-total"><span>Change request total</span><strong>$6,600.00</strong></div></div><div className="timeline-notice"><div className="timeline-icon"><Clock3 size={16} /></div><div><strong>Timeline impact</strong><span>Estimated delivery: +1 sprint after written approval</span></div></div><div className="document-terms"><strong>Approval & terms</strong><p>Work begins upon written approval. This change request extends the existing SOW; all original terms remain in effect.</p></div><div className="signature-row"><div><span>CLIENT APPROVAL</span><div className="signature-line"/><small>Name / signature</small></div><div><span>DATE</span><div className="signature-line"/><small>MM / DD / YYYY</small></div></div><div className="document-footer"><span>ScopeGuard AI <b>·</b> Q4 Enterprise ERP Rollout</span><span>CONFIDENTIAL <b>·</b> 1 OF 1</span></div></div>
      <aside className="proposal-aside"><div className="aside-heading"><div className="aside-icon"><Gauge size={17} /></div><div><h3>Margin protection</h3><p>Potential value captured</p></div></div><div className="protection-amount">$6,600<span>.00</span></div><div className="protection-caption">unbilled work converted to a change order</div><div className="aside-rule"/><div className="aside-stat"><span>Additional effort</span><strong>44 hours</strong></div><div className="aside-stat"><span>Baseline rate</span><strong>$150 / hour</strong></div><div className="aside-stat"><span>Schedule impact</span><strong>+1 sprint</strong></div><div className="aside-callout"><ShieldCheck size={15}/><span>Priced at the approved project rate from the baseline vault.</span></div><Button className="audit-button aside-export" onClick={onExport}><FileText size={15}/> Export proposal</Button><Button variant="outline" className="aside-copy" onClick={onCopy}><Copy size={14}/> {copied ? "Copied to clipboard" : "Copy proposal text"}</Button><p className="prototype-note">Sample proposal · Not a legal document</p></aside>
    </div><div className="prototype-banner"><Sparkles size={15}/><span>This is a sample change request using demo data. Connect a document service later to generate branded PDF proposals.</span></div></div>;
}

function BaselineView() {
  return <div className="content-view baseline-view"><div className="section-toolbar baseline-toolbar"><div><div className="section-label"><span className="live-indicator"/> APPROVED STATEMENT OF WORK <span className="section-id">VERSION 2.4</span></div><h2>ERP Rollout · Project baseline</h2><p>Approved September 12, 2026 <span>·</span> Acme Corporation</p></div><Button variant="outline" onClick={() => window.print()}><FileText size={15}/> Print baseline</Button></div><div className="baseline-stats"><div className="baseline-stat"><span>APPROVED BUDGET</span><strong>$45,000</strong><small>300 hours at blended rate</small></div><div className="baseline-stat"><span>BLENDED RATE</span><strong>$150 <small>/ hour</small></strong><small>Agreed project rate</small></div><div className="baseline-stat"><span>PROJECT TIMELINE</span><strong>12 weeks</strong><small>Oct 01 — Dec 24, 2026</small></div><div className="baseline-stat"><span>CHANGE CONTROL</span><strong>Written approval</strong><small>Required before new work</small></div></div><div className="baseline-main-grid"><div className="baseline-section"><div className="baseline-section-heading"><div><h3><CheckCheck size={17}/> Approved deliverables</h3><p>6 outcomes included in the original statement of work.</p></div><Badge className="deliverable-count">6 INCLUDED</Badge></div><div className="deliverable-list">{[["ERP core configuration","Finance, procurement, and inventory modules"],["Data migration","Up to 3 source systems · 2 historical years"],["Standard reporting suite","12 pre-defined operational reports"],["Role-based access control","4 role types · subsidiary-level permissions"],["Integration layer","2 agreed vendor API connections"],["Admin enablement","2 training sessions · handover documentation"]].map(([name, details], i) => <div className="deliverable-row" key={name}><div className="deliverable-check"><Check size={13}/></div><div className="deliverable-copy"><strong>{name}</strong><span>{details}</span></div><span className="deliverable-id">D-{String(i + 1).padStart(2, "0")}</span></div>)}</div></div><div className="baseline-section boundaries-section"><div className="baseline-section-heading"><div><h3><ShieldAlert size={17}/> Scope boundaries</h3><p>Items requiring a separate change request.</p></div></div><div className="boundary-list">{[["Custom report development","Any report beyond the 12 agreed templates"],["Additional API integrations","Third-party systems outside the two named vendors"],["Custom data fields","New fields not defined in the approved data mapping"],["Extended historical migration","Data older than the agreed two-year window"],["Post-launch support","Ongoing maintenance after the handover period"]].map(([name, details]) => <div className="boundary-row" key={name}><span className="boundary-mark"><ArrowUpRight size={13}/></span><div><strong>{name}</strong><span>{details}</span></div></div>)}</div><div className="boundary-footnote"><CircleHelp size={14}/> When unclear, request client clarification before proceeding.</div></div></div><div className="baseline-source"><FileCheck2 size={15}/><span>Source document: <strong>Acme_ERP_SOW_v2.4.pdf</strong></span><span className="verified-source"><BadgeCheck size={14}/> Verified baseline</span><span className="source-updated">Updated by Rini Lim · Sep 12, 2026</span></div><div className="prototype-banner"><Sparkles size={15}/><span>Baseline details are illustrative. Connect your document repository to sync approved SOWs.</span></div></div>;
}

function AuditView({ auditCount, onNotify }: { auditCount: number; onNotify: (message: string) => void }) {
  const rows: [string, string, string, string, string, string][] = [
    ["Oct 24, 2026", "Bulk report export", "CR-0284", "Approved CR", "+$4,800", "RL"],
    ["Oct 22, 2026", "Subsidiary access rules", "SG-0281", "Added to sprint", "$0", "JM"],
    ["Oct 18, 2026", "Historical data extension", "CR-0276", "Approved CR", "+$8,250", "RL"],
    ["Oct 15, 2026", "Custom invoice branding", "SG-0272", "Rejected", "$0", "AK"],
    ["Oct 11, 2026", "Vendor API expansion", "CR-0263", "Approved CR", "+$3,600", "JM"],
    ["Oct 08, 2026", "New user onboarding flow", "SG-0258", "Added to sprint", "$0", "RL"],
    ["Oct 02, 2026", "Regional currency conversion", "CR-0249", "Approved CR", "+$5,100", "AK"],
  ];
  return <div className="content-view audit-view"><div className="section-toolbar audit-toolbar"><div><div className="section-label"><span className="live-indicator"/> PROJECT GOVERNANCE <span className="section-id">{auditCount} RECORDS</span></div><h2>Margin & audit log</h2><p>A decision trail for scope changes across this project.</p></div><Button variant="outline" onClick={() => onNotify("Export prepared · demo audit data")}><FileText size={15}/> Export log</Button></div><div className="audit-overview"><div className="audit-overview-card"><div className="overview-icon green-icon"><Banknote size={17}/></div><span>VALUE PROTECTED</span><strong>$21,750</strong><small><ArrowUpRight size={12}/> Across 4 approved change requests</small></div><div className="audit-overview-card"><div className="overview-icon blue-icon"><ScanSearch size={17}/></div><span>SCOPE REVIEWS</span><strong>{auditCount}</strong><small>Last review · Today, 10:42 AM</small></div><div className="audit-overview-card"><div className="overview-icon amber-icon"><Clock3 size={17}/></div><span>AWAITING APPROVAL</span><strong>2 <small>requests</small></strong><small>$6,600 proposed value</small></div><div className="audit-overview-card"><div className="overview-icon red-icon"><ArrowDownRight size={17}/></div><span>DECLINED CHANGES</span><strong>1</strong><small>Protected from unplanned work</small></div></div><div className="log-panel"><div className="log-panel-head"><div><h3>Scope decision history</h3><p>All reviews and client-facing change requests.</p></div><div className="log-tools"><Button variant="outline" size="sm" onClick={() => onNotify("Showing all audit decisions")}>All decisions <ChevronDown size={13}/></Button><Button size="icon" variant="outline" aria-label="Search audit log" onClick={() => onNotify("Search is available in the full version")}><Search size={15}/></Button></div></div><div className="audit-table-wrap"><table className="audit-table"><thead><tr><th>DATE</th><th>REQUEST / CHANGE</th><th>REFERENCE</th><th>OUTCOME</th><th>VALUE PROTECTED</th><th>OWNER</th><th aria-label="Actions"/></tr></thead><tbody>{rows.map(([date, title, ref, status, amount, owner]) => <tr key={ref}><td className="table-date">{date}</td><td className="table-request"><strong>{title}</strong></td><td className="table-reference">{ref}</td><td><Badge className={`log-status ${status === "Approved CR" ? "log-approved" : status === "Rejected" ? "log-rejected" : "log-backlog"}`}><span/> {status}</Badge></td><td className={amount.startsWith("+") ? "table-value" : "table-zero"}>{amount}</td><td><div className="owner-chip">{owner}</div></td><td><Button size="icon" variant="ghost" aria-label={`View ${ref} details`} onClick={() => onNotify(`${ref} · ${status} · ${amount} protected`)}><MoreHorizontal size={16}/></Button></td></tr>)}</tbody></table></div><div className="table-pagination"><span>Showing <strong>7</strong> of <strong>{auditCount}</strong> audit records</span><div><Button size="sm" variant="outline" disabled>Previous</Button><Button size="sm" variant="outline" onClick={() => onNotify("You're viewing the latest records")}>Next</Button></div></div></div><div className="audit-footline"><ShieldCheck size={15}/><span>Every decision is recorded against the approved SOW baseline.</span><span className="audit-updated">Updated just now</span></div><div className="prototype-banner"><Sparkles size={15}/><span>Audit history uses sample project data. Connect Jira and your project systems to record live decisions.</span></div></div>;
}