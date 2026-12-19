import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  Download,
  FileText,
  GitBranch,
  Layers,
  MessageSquare,
  PlayCircle,
  Scale,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import heroBlueprintImg from "../assets/images/agent_fault_hero_blueprint_1797696898923.jpg";
import sentinelMarkImg from "../assets/images/agent_fault_sentinel_mark_1797696900687.jpg";
import enterpriseDeskImg from "../assets/images/agent_fault_enterprise_desk_1797696899056.jpg";

interface AgentFaultLandingProps {
  onOpenWorkbench: () => void;
  onOpenChat: () => void;
}

type IndustryFilter =
  | "all"
  | "operations"
  | "legal"
  | "finance"
  | "regulated";

interface CapabilityItem {
  id: string;
  icon: typeof ShieldCheck;
  title: string;
  summary: string;
  outcome: string;
}

interface ProblemSolutionPair {
  index: string;
  problem: string;
  whyLegacyFails: string;
  faultlineSolution: string;
}

interface IndustrySolution {
  id: string;
  category: Exclude<IndustryFilter, "all">;
  categoryLabel: string;
  title: string;
  buyers: string;
  archiveTypes: string;
  challenge: string;
  deliverable: string;
}

type EmbeddedDocId = "brief" | "demo" | "playground";

interface EmbeddedDocSpec {
  id: EmbeddedDocId;
  title: string;
  subtitle: string;
  description: string;
  src: string;
  fileName: string;
  kind: "pdf" | "html";
}

const CAPABILITIES: CapabilityItem[] = [
  {
    id: "multi-hop",
    icon: GitBranch,
    title: "Multi-Hop Entity Resolution",
    summary:
      "Ingests entire unsorted document rooms in a single context pass—linking subsidiaries, M&A aliases, counterparties, and asset identifiers without Top-K chunking blind spots.",
    outcome: "Surfaces hidden convergence and cross-entity exposure across distant records.",
  },
  {
    id: "temporal",
    icon: Clock,
    title: "Temporal Precedence Engine",
    summary:
      "Distinguishes active executed amendments from unsigned drafts, side letters, and superseded notices—even when older language reads more explicitly.",
    outcome: "Prevents teams from making live commitments against expired terms.",
  },
  {
    id: "sha256",
    icon: ShieldCheck,
    title: "Fail-Closed Citation Verification",
    summary:
      "Independently checks every extracted quote against source bytes using SHA-256 provenance hashing and rejects truncated or ungrounded generations.",
    outcome: "Zero unverified claims pass into downstream approval workflows.",
  },
  {
    id: "status-gate",
    icon: Scale,
    title: "Status & Confidence Gating",
    summary:
      "Enforces strict consistency between evidence completeness and final labels. Any claim marked complete with a missing required leg is automatically held for review.",
    outcome: "Eliminates silent overconfidence before executive sign-off.",
  },
  {
    id: "counterfactual",
    icon: SlidersHorizontal,
    title: "Counterfactual Sensitivity Audits",
    summary:
      "Tests decision stability by introducing controlled single-document revisions and measuring both target sensitivity and unrelated portfolio regressions.",
    outcome: "Quantifies how resilient an audit pipeline is to mid-cycle document edits.",
  },
  {
    id: "routing",
    icon: Layers,
    title: "Honest Control Routing",
    summary:
      "Benchmarks long-context reasoning directly against fast deterministic parsers on structured schemas—reserving compute strictly for unstructured, alias-heavy workloads.",
    outcome: "Disciplined cost and latency economics at enterprise scale.",
  },
];

const PROBLEM_SOLUTIONS: ProblemSolutionPair[] = [
  {
    index: "01",
    problem: "Hidden concentration across fragmented legal entities",
    whyLegacyFails:
      "ERP tables and siloed spreadsheets track direct counterparties, missing shared physical hubs, cloud regions, collateral pools, or upstream owners.",
    faultlineSolution:
      "Maps full end-to-end provenance graphs across contracts, amendments, and operational logs in one unified pass.",
  },
  {
    index: "02",
    problem: "Real citations that are already out of date",
    whyLegacyFails:
      "Standard quote checkers verify only that a sentence exists somewhere in the corpus—not whether a later signed record superseded it.",
    faultlineSolution:
      "Evaluates execution authority and effective-date precedence before granting any quote decision-grade status.",
  },
  {
    index: "03",
    problem: "Confident answers built on incomplete evidence",
    whyLegacyFails:
      "Generative models routinely label unresolved conflicts as resolved when one corroborating leg exists and another is blank.",
    faultlineSolution:
      "Applies deterministic fail-closed gates that route every incomplete, conflicting, or truncated item straight to an exception queue.",
  },
  {
    index: "04",
    problem: "Multi-hop context collapse under Top-K retrieval",
    whyLegacyFails:
      "Vector and lexical search pull direct keyword matches while missing intermediate alias crosswalks separated by hundreds of files.",
    faultlineSolution:
      "Uses full-archive single-pass reasoning paired with independent byte-level quote checks to keep distant hops in view simultaneously.",
  },
  {
    index: "05",
    problem: "Brittle rule engines that break on real-world drift",
    whyLegacyFails:
      "Regex and template extractors excel on clean standardized forms but fail silently once M&A integration introduces inconsistent phrasing.",
    faultlineSolution:
      "Routes clean structured segments to fast deterministic parsers and escalates irregular prose to single-pass reasoning.",
  },
  {
    index: "06",
    problem: "Unverifiable AI outputs in regulated audits",
    whyLegacyFails:
      "Narrative summaries lack reproducible audit trails, cryptographic hashes, and versioned baseline comparisons required by boards and regulators.",
    faultlineSolution:
      "Exports immutable JSON/CSV exception ledgers, SHA-256 citation hashes, and raw telemetry for every review cycle.",
  },
];

const INDUSTRY_SOLUTIONS: IndustrySolution[] = [
  {
    id: "supply",
    category: "operations",
    categoryLabel: "Operations & Infrastructure",
    title: "Multi-Tier Supply Chain & Logistics Continuity",
    buyers: "COOs · VP Supply Chain · Chief Procurement Officers",
    archiveTypes: "POs, M&A alias memos, signed amendments, bills of lading, carrier dispatches",
    challenge:
      "Independent primary and backup vendors silently converge on a single terminal, customs annex, fab, or sub-tier processor.",
    deliverable:
      "Concentration exposure ledger separating confirmed diversified capacity from shared-node and unconfirmed spend.",
  },
  {
    id: "ma",
    category: "legal",
    categoryLabel: "Legal & Compliance",
    title: "M&A Data-Room & Change-of-Control Diligence",
    buyers: "PE Deal Teams · General Counsel · Corporate Development",
    archiveTypes: "Master agreements, side letters, schedules, closing binders, redlines",
    challenge:
      "A single executed addendum inside a multi-thousand-document VDR modifies assignment rights, indemnities, or consent triggers across subsidiaries.",
    deliverable:
      "Clause-authority matrix citing controlling signed language and flagging unsigned drafts or contradictory schedules.",
  },
  {
    id: "insurance",
    category: "finance",
    categoryLabel: "Finance & Risk",
    title: "Commercial Insurance & Reinsurance Accumulation",
    buyers: "Chief Underwriting Officers · Catastrophe Risk · Chief Risk Officers",
    archiveTypes: "Policy wordings, endorsements, bordereaux, facultative slips, schedules",
    challenge:
      "Separate property, marine, cyber, and business-interruption binders accumulate correlated exposure onto one physical or digital choke point.",
    deliverable:
      "Verified accumulation schedule separating independent limits from unresolved endorsements prior to binding.",
  },
  {
    id: "clinical",
    category: "regulated",
    categoryLabel: "Life Sciences & Safety",
    title: "Clinical Protocol Amendments & Regulatory Filings",
    buyers: "VP Regulatory Affairs · Biopharma Sponsors · CRO Quality Leads",
    archiveTypes: "Protocol histories, IRB approvals, SAP versions, investigator letters, safety memos",
    challenge:
      "Draft dosing updates circulate alongside superseded signed protocols, risking non-compliant eligibility or safety references.",
    deliverable:
      "Time-ordered amendment ledger with strict effective-date provenance and mandatory hold flags on execution conflicts.",
  },
  {
    id: "credit",
    category: "finance",
    categoryLabel: "Finance & Risk",
    title: "Private Credit Covenants & Debt Indenture Review",
    buyers: "Credit Funds · Corporate Treasurers · Restructuring Advisors",
    archiveTypes: "Credit agreements, waivers, intercreditor docs, compliance certificates",
    challenge:
      "Nested basket definitions and amendments shift collateral guarantees across unrestricted subsidiaries over multiple cycles.",
    deliverable:
      "Covenant verification pack tying every headroom assertion to its controlling executed carve-out.",
  },
  {
    id: "epc",
    category: "operations",
    categoryLabel: "Operations & Infrastructure",
    title: "Capital Projects, EPC Claims & Change Orders",
    buyers: "Infrastructure Sponsors · Capital Project Directors · Project Finance",
    archiveTypes: "Baseline specs, RFIs, field diaries, executed change orders, lien waivers",
    challenge:
      "Competing site notices and milestone certificates obscure liquidated-damages triggers and unapproved scope shifts.",
    deliverable:
      "Claim-readiness ledger separating executed cost entitlements from disputed or incomplete notices.",
  },
  {
    id: "grc",
    category: "legal",
    categoryLabel: "Legal & Compliance",
    title: "Enterprise GRC, DPA & Vendor Trust Auditing",
    buyers: "CISOs · Privacy Counsel · Enterprise Procurement",
    archiveTypes: "SOC 2 bridge letters, subprocessors, legacy DPAs, residency addenda",
    challenge:
      "Acquired product lines carry conflicting data-residency and subprocessor obligations across outdated trust packets.",
    deliverable:
      "Current-authority compliance register verifying whether every commitment rests on active signed evidence.",
  },
  {
    id: "aviation",
    category: "regulated",
    categoryLabel: "Life Sciences & Safety",
    title: "Aviation, Rail & Industrial Fleet Directives",
    buyers: "Fleet Safety Directors · MRO Operators · Equipment Lessors",
    archiveTypes: "Airworthiness directives, service bulletins, part substitutions, maintenance sign-offs",
    challenge:
      "Component serial substitutions and amended directives obscure assets lacking complete current inspection provenance.",
    deliverable:
      "Fail-closed airworthiness exception register holding any asset missing a verified active sign-off hash.",
  },
];

const FILTER_TABS: Array<{ id: IndustryFilter; label: string }> = [
  { id: "all", label: "All Industries" },
  { id: "operations", label: "Operations & Infra" },
  { id: "legal", label: "Legal & Compliance" },
  { id: "finance", label: "Finance & Risk" },
  { id: "regulated", label: "Life Sciences & Safety" },
];

const EMBEDDED_DOCS: EmbeddedDocSpec[] = [
  {
    id: "brief",
    title: "Executive Architecture Deck",
    subtitle: "PDF · 10 Pages",
    description:
      "Visual brief covering single-pass epistemic verification, benchmark results, and stopping rules.",
    src: "media/Faultline_Brief.pdf",
    fileName: "Faultline_Brief.pdf",
    kind: "pdf",
  },
  {
    id: "demo",
    title: "Interactive Case Study Replay",
    subtitle: "HTML · Case Study 01",
    description:
      "Step-by-step replay of the synthetic supply-chain continuity study comparing baseline vs. 1-document edit.",
    src: "media/Faultline_Demo.html",
    fileName: "Faultline_Demo.html",
    kind: "html",
  },
  {
    id: "playground",
    title: "200k-Token Scale Report",
    subtitle: "HTML · Track 2",
    description:
      "Evaluation report across 7,457 records demonstrating temporal drift detection at extended context scale.",
    src: "media/Faultline_Playground.html",
    fileName: "Faultline_Playground.html",
    kind: "html",
  },
];

export function AgentFaultLanding({
  onOpenWorkbench,
  onOpenChat,
}: AgentFaultLandingProps) {
  const [industryFilter, setIndustryFilter] = useState<IndustryFilter>("all");
  const [activeDoc, setActiveDoc] = useState<EmbeddedDocId>("brief");
  const [videoNotice, setVideoNotice] = useState<Record<string, boolean>>({});
  const currentDoc =
    EMBEDDED_DOCS.find((d) => d.id === activeDoc) ?? EMBEDDED_DOCS[0];

  const visibleIndustries =
    industryFilter === "all"
      ? INDUSTRY_SOLUTIONS
      : INDUSTRY_SOLUTIONS.filter((v) => v.category === industryFilter);

  return (
    <div className="space-y-24 pb-20">
      {/* 1. Enterprise SaaS Hero */}
      <section id="overview" className="pt-8 md:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between gap-8">
            <div className="space-y-6">
              <p className="text-xs font-medium tracking-wide text-[#474989]">
                Faultline Enterprise · Agent FAULT Platform
              </p>

              <h1 className="font-display text-[clamp(2.35rem,4.2vw,3.75rem)] font-medium leading-[1.06] tracking-[-0.025em] text-[#191D37] [text-wrap:balance]">
                Which commitments can your team rely on?
              </h1>

              <p className="max-w-xl text-base md:text-[17px] leading-[1.65] text-[#494F6D]">
                Trace a commitment across contracts, amendments and operating records. See which terms still apply, where the evidence conflicts and what your team needs before approval.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={onOpenWorkbench}
                className="inline-flex items-center gap-2 rounded-md bg-[#474989] px-5 py-3 text-sm font-medium text-white hover:bg-[#37396F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open Verification Workbench
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onOpenChat}
                className="inline-flex items-center gap-2 rounded-md border border-[#CFD4CC] bg-white px-5 py-3 text-sm font-medium text-[#191D37] hover:bg-[#EEF0EC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <MessageSquare className="h-4 w-4 text-[#474989]" />
                Review guide
              </button>

              <a
                href="marketing.html"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#494F6D] hover:text-[#191D37] underline underline-offset-4 decoration-[#C8CEC5] hover:decoration-[#191D37] transition-colors whitespace-nowrap"
              >
                Standalone Product Brochure
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[300px] lg:min-h-[420px] overflow-hidden rounded-lg border border-[#E0E3DD] bg-[#E7EAE5]">
              <img
                src={heroBlueprintImg}
                alt="Architectural scale model symbolizing multi-path structural convergence and independent verification"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#191D37]/75 via-[#191D37]/25 to-transparent p-5">
                <p className="text-xs font-medium text-[#F7F8FC]">
                  Enterprise Audit Layer · Long-Context Reasoning + Deterministic Fail-Closed Verification
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Executive Pillar Strip */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-y border-[#E0E3DD] divide-y sm:divide-y-0 sm:divide-x divide-[#E0E3DD] bg-white rounded-lg border">
          <div className="p-6 space-y-1">
            <p className="text-xs font-medium text-[#474989]">Architecture</p>
            <p className="font-display text-xl font-medium text-[#191D37]">
              Single-Pass Ingestion
            </p>
            <p className="text-xs text-[#494F6D] leading-relaxed">
              Evaluates full document sets jointly without brittle chunk boundaries.
            </p>
          </div>
          <div className="p-6 space-y-1">
            <p className="text-xs font-medium text-[#474989]">Evidence Gate</p>
            <p className="font-display text-xl font-medium text-[#191D37]">
              SHA-256 Provenance
            </p>
            <p className="text-xs text-[#494F6D] leading-relaxed">
              Every accepted citation matches exact source bytes before downstream release.
            </p>
          </div>
          <div className="p-6 space-y-1">
            <p className="text-xs font-medium text-[#705693]">Risk Posture</p>
            <p className="font-display text-xl font-medium text-[#191D37]">
              Fail-Closed Abstention
            </p>
            <p className="text-xs text-[#494F6D] leading-relaxed">
              Conflicting, stale, or truncated records route automatically to human review.
            </p>
          </div>
          <div className="p-6 space-y-1">
            <p className="text-xs font-medium text-[#494F6D]">Governance</p>
            <p className="font-display text-xl font-medium text-[#191D37]">
              Audit-Ready Ledgers
            </p>
            <p className="text-xs text-[#494F6D] leading-relaxed">
              Versioned exports with raw outputs, token telemetry, and control benchmarks.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Platform Architecture & Agent FAULT Identity */}
      <section id="platform" className="space-y-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <div className="lg:col-span-5">
            <div className="aspect-square overflow-hidden rounded-lg border border-[#E0E3DD] bg-[#EAECE8]">
              <img
                src={sentinelMarkImg}
                alt="Faultline architectural emblem depicting converging paths meeting an independent verification prism"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <p className="text-xs font-medium text-[#474989]">
              Product Architecture · Agent FAULT
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-medium leading-[1.12] tracking-[-0.02em] text-[#191D37] [text-wrap:balance]">
              Built for executives who cannot mistake fluent summaries for verified facts.
            </h2>
            <p className="text-base leading-[1.7] text-[#494F6D] max-w-2xl">
              Reviewers often have to reconcile <span className="font-medium text-[#191D37]">corporate aliases, superseded notices, unsigned drafts, and missing operational confirmations</span>. Faultline pairs long-context reasoning (powered by SubQ Savant under the hood) with an independent deterministic verifier that refuses to certify incomplete evidence.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 border-t border-[#E0E3DD] pt-6 text-sm">
              <div className="space-y-1">
                <p className="font-semibold text-[#191D37]">
                  Question 1 · Authority
                </p>
                <p className="text-[#494F6D] leading-relaxed">
                  Which signed instruction legally governs today across the full amendment chain?
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-[#191D37]">
                  Question 2 · Confirmation
                </p>
                <p className="text-[#494F6D] leading-relaxed">
                  Is there independent operational proof that the required execution actually holds?
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 6 Core Platform Capabilities */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CAPABILITIES.map((cap) => {
            const Icon = cap.icon;
            return (
              <div
                key={cap.id}
                className="rounded-lg border border-[#E0E3DD] bg-white p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <Icon className="h-5 w-5 text-[#474989]" />
                  <h3 className="font-display text-xl font-medium text-[#191D37]">
                    {cap.title}
                  </h3>
                  <p className="text-sm text-[#494F6D] leading-relaxed">
                    {cap.summary}
                  </p>
                </div>
                <p className="border-t border-[#EEF0EC] pt-3 text-xs font-medium text-[#191D37]">
                  {cap.outcome}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Problem Classes & Solutions Matrix */}
      <section className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E0E3DD] pb-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-[#474989]">
              Problems Solved
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-medium tracking-[-0.02em] text-[#191D37]">
              Six structural failure modes Faultline removes from high-stakes review.
            </h2>
          </div>
          <p className="text-xs text-[#6F7B76]">
            General-purpose verification patterns independent of industry format
          </p>
        </div>

        <div className="overflow-hidden rounded-lg border border-[#E0E3DD] bg-white divide-y divide-[#E0E3DD]">
          <div className="hidden lg:grid grid-cols-12 gap-6 bg-[#F0F2EE] px-6 py-3 text-xs font-medium text-[#494F6D]">
            <span className="col-span-4">Enterprise Problem</span>
            <span className="col-span-4">Why Legacy Workflows Miss It</span>
            <span className="col-span-4">Faultline Solution</span>
          </div>
          {PROBLEM_SOLUTIONS.map((row) => (
            <div
              key={row.index}
              className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 px-6 py-5 text-sm items-start"
            >
              <div className="lg:col-span-4 space-y-1">
                <span className="font-mono text-xs text-[#6F7B76]">
                  {row.index}
                </span>
                <p className="font-medium text-[#191D37]">{row.problem}</p>
              </div>
              <p className="lg:col-span-4 text-[#494F6D] leading-relaxed">
                {row.whyLegacyFails}
              </p>
              <p className="lg:col-span-4 text-[#191D37] leading-relaxed">
                {row.faultlineSolution}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Target Industries & Solutions */}
      <section id="industries" className="space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
            <p className="text-xs font-medium text-[#474989]">
              Industries &amp; Use Cases
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-medium leading-[1.12] tracking-[-0.02em] text-[#191D37] [text-wrap:balance]">
              One verification engine across every document-heavy enterprise vertical.
            </h2>
            <p className="text-base leading-[1.7] text-[#494F6D] max-w-2xl">
              Wherever high-value decisions depend on linking legal commitments, historical revisions, and operational confirmations inside messy archives, Faultline deploys as a managed SaaS workflow, private VPC service, or embedded verification SDK.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="h-full min-h-[240px] overflow-hidden rounded-lg border border-[#E0E3DD] bg-[#E8EAE6]">
              <img
                src={enterpriseDeskImg}
                alt="Executive review table prepared for enterprise audit and governance review"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E0E3DD] pb-4">
          <div
            className="flex flex-wrap items-center gap-1 rounded-lg bg-[#ECEFE9] p-1"
            role="tablist"
            aria-label="Filter industries"
          >
            {FILTER_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={industryFilter === tab.id}
                onClick={() => setIndustryFilter(tab.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  industryFilter === tab.id
                    ? "bg-white text-[#191D37] shadow-xs"
                    : "text-[#494F6D] hover:text-[#191D37]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-[#6F7B76] tabular-nums">
            Showing {visibleIndustries.length} of {INDUSTRY_SOLUTIONS.length} enterprise solutions
          </p>
        </div>

        {/* Industry Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {visibleIndustries.map((item) => (
            <article
              key={item.id}
              className="rounded-lg border border-[#E0E3DD] bg-white p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <p className="text-xs text-[#6F7B76]">{item.categoryLabel}</p>
                <h3 className="font-display text-xl font-medium text-[#191D37]">
                  {item.title}
                </h3>
                <p className="text-xs font-medium text-[#474989]">
                  {item.buyers}
                </p>
                <p className="text-sm text-[#494F6D] leading-relaxed">
                  {item.challenge}
                </p>
              </div>
              <div className="border-t border-[#EEF0EC] pt-3 space-y-1.5 text-xs text-[#494F6D]">
                <p>
                  <span className="font-medium text-[#191D37]">
                    Typical archive:{" "}
                  </span>
                  {item.archiveTypes}
                </p>
                <p>
                  <span className="font-medium text-[#191D37]">
                    Output ledger:{" "}
                  </span>
                  {item.deliverable}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* Commercial Deployment Models */}
        <div className="rounded-lg border border-[#E0E3DD] bg-white p-7 space-y-5">
          <div className="space-y-1">
            <h3 className="font-display text-2xl font-medium text-[#191D37]">
              Proposed deployment options
            </h3>
            <p className="text-sm text-[#494F6D]">
              The workbench runs on synthetic portfolios. The following deployment options are proposed for pilot partners.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E0E3DD]">
            <div className="py-4 md:py-0 md:pr-6 space-y-2">
              <p className="text-xs font-medium text-[#474989]">Managed SaaS</p>
              <h4 className="font-display text-lg font-medium text-[#191D37]">
                Faultline Workspace
              </h4>
              <p className="text-sm text-[#494F6D] leading-relaxed">
                Upload document rooms via browser or connector. Long-context inference runs invisibly under the hood; business teams receive exception queues, executive briefs, and signed audit exports.
              </p>
            </div>
            <div className="py-4 md:py-0 md:px-6 space-y-2">
              <p className="text-xs font-medium text-[#6F7B76]">
                Enterprise Private Cloud
              </p>
              <h4 className="font-display text-lg font-medium text-[#191D37]">
                VPC &amp; Custom Schema Pack
              </h4>
              <p className="text-sm text-[#494F6D] leading-relaxed">
                Deployed inside customer infrastructure with SSO, role-based review sign-off, ERP/CLM integrations, and domain-specific temporal precedence policies.
              </p>
            </div>
            <div className="py-4 md:py-0 md:pl-6 space-y-2">
              <p className="text-xs font-medium text-[#6F7B76]">
                Platform Integration
              </p>
              <h4 className="font-display text-lg font-medium text-[#191D37]">
                Verification SDK &amp; API
              </h4>
              <p className="text-sm text-[#494F6D] leading-relaxed">
                Embed deterministic SHA-256 quote checking, status-consistency gates, and counterfactual regression tests directly into existing agentic pipelines.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Validation Study Summary (Scoped properly as ONE case study) */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E0E3DD] pb-5">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-medium text-[#6F7B76]">
              Validation Study 01 · Supply-Chain Continuity Benchmark
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-medium tracking-[-0.02em] text-[#191D37]">
              How we proved the verification architecture empirically.
            </h2>
          </div>
          <button
            type="button"
            onClick={onOpenWorkbench}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#474989] hover:text-[#37396F] transition-colors whitespace-nowrap cursor-pointer"
          >
            Inspect live benchmark records
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-x-auto rounded-lg border border-[#E0E3DD] bg-white">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-[#E0E3DD] bg-[#F0F2EE] text-xs font-medium text-[#494F6D]">
              <tr>
                <th className="px-5 py-3">Evaluation Track</th>
                <th className="px-5 py-3">Archive Scope</th>
                <th className="px-5 py-3">Recorded Outcome</th>
                <th className="px-5 py-3">Architectural Lesson</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF0EC] text-[#191D37]">
              <tr>
                <td className="px-5 py-4 font-medium">
                  Track 1 · CLI Verifier Harness
                </td>
                <td className="px-5 py-4 text-[#494F6D]">
                  Opaque entity IDs &amp; alias chains
                </td>
                <td className="px-5 py-4 font-mono text-xs tabular-nums">
                  Hardened schema audit
                </td>
                <td className="px-5 py-4 text-[#494F6D]">
                  Opaque identifiers eliminate shortcut guessing and expose citation drift immediately.
                </td>
              </tr>
              <tr>
                <td className="px-5 py-4 font-medium">
                  Track 2 · Extended-Scale Playground
                </td>
                <td className="px-5 py-4 text-[#494F6D]">
                  7,457 records · 200,568 input tokens
                </td>
                <td className="px-5 py-4 font-mono text-xs tabular-nums">
                  17/20 exact · 107/107 quotes
                </td>
                <td className="px-5 py-4 text-[#494F6D]">
                  Real quotes can still be superseded—temporal authority must be verified independently.
                </td>
              </tr>
              <tr>
                <td className="px-5 py-4 font-medium">
                  Track 3 · Single-Pass API &amp; Perturbation
                </td>
                <td className="px-5 py-4 text-[#494F6D]">
                  469 shuffled docs · 32 orders + 1-doc edit
                </td>
                <td className="px-5 py-4 font-mono text-xs tabular-nums">
                  32/32 base · 19/32 strict post-edit
                </td>
                <td className="px-5 py-4 text-[#494F6D]">
                  13 incomplete outputs said “resolved”. The added policy flags these for review.
                </td>
              </tr>
              <tr>
                <td className="px-5 py-4 font-medium">
                  Control Baselines (Same Corpus)
                </td>
                <td className="px-5 py-4 text-[#494F6D]">
                  Deterministic parser vs. Top-5 lexical RAG
                </td>
                <td className="px-5 py-4 font-mono text-xs tabular-nums">
                  32/32 (4 ms) vs. 0/32 (20 ms)
                </td>
                <td className="px-5 py-4 text-[#494F6D]">
                  Use rigid parsers on stable templates; reserve long-context models for irregular multi-hop prose.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 6. Embedded Media, Deck & Evidence Library */}
      <section
        id="materials"
        className="-mx-6 px-6 py-16 md:py-20 bg-[#191D37] text-[#F7F8FC] rounded-xl"
      >
        <div className="mx-auto max-w-6xl space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#313858] pb-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-medium tracking-wide text-[#C6C2FC]">
                Demos, Executive Deck &amp; Replays
              </p>
              <h2 className="font-display text-3xl md:text-4xl font-medium tracking-[-0.02em] text-white">
                Review every film, briefing deck, and replay directly on this page.
              </h2>
            </div>
            <a
              href="marketing.html"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C6C2FC] hover:text-white underline underline-offset-4 whitespace-nowrap"
            >
              Open Standalone Brochure Page
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="rounded-lg border border-[#313858] bg-[#222745] overflow-hidden flex flex-col">
              <div className="aspect-video bg-[#0F1412] relative">
                {videoNotice.hack ? (
                  <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center space-y-3">
                    <PlayCircle className="h-8 w-8 text-[#C6C2FC]" />
                    <p className="text-sm text-[#E6ECEA]">
                      Inline playback failed in this browser. Download directly:
                    </p>
                    <a
                      href="media/Faultline_Hackathon_Demo.mp4"
                      download="Faultline_Hackathon_Demo.mp4"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C6C2FC] underline underline-offset-4"
                    >
                      Download Faultline_Hackathon_Demo.mp4
                      <Download className="h-4 w-4" />
                    </a>
                  </div>
                ) : (
                  <video
                    controls
                    preload="metadata"
                    className="h-full w-full object-cover"
                    onError={() =>
                      setVideoNotice((prev) => ({ ...prev, hack: true }))
                    }
                  >
                    <source
                      src="media/Faultline_Hackathon_Demo.mp4"
                      type="video/mp4"
                    />
                  </video>
                )}
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <p className="text-xs text-[#C6C2FC]">
                    2m 09s · Product Walkthrough
                  </p>
                  <h3 className="mt-1 font-display text-xl text-white">
                    Verification Workbench &amp; 3-Track Audit Demo
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#B6BFBC]">
                    Demonstrates clean reset state, single-pass execution, portfolio exposure breakdown, perturbation auditing, provenance inspection, and reproducible ZIP exports.
                  </p>
                </div>
                <a
                  href="media/Faultline_Hackathon_Demo.mp4"
                  download="Faultline_Hackathon_Demo.mp4"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D5E6E3] hover:text-white transition-colors"
                >
                  Download MP4
                  <Download className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            <div className="rounded-lg border border-[#313858] bg-[#222745] overflow-hidden flex flex-col">
              <div className="aspect-video bg-[#0F1412] relative">
                {videoNotice.pitch ? (
                  <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center space-y-3">
                    <PlayCircle className="h-8 w-8 text-[#C6C2FC]" />
                    <p className="text-sm text-[#E6ECEA]">
                      Inline playback failed in this browser. Download directly:
                    </p>
                    <a
                      href="media/Faultline_Prize_Demo.mp4"
                      download="Faultline_Prize_Demo.mp4"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C6C2FC] underline underline-offset-4"
                    >
                      Download Faultline_Prize_Demo.mp4
                      <Download className="h-4 w-4" />
                    </a>
                  </div>
                ) : (
                  <video
                    controls
                    preload="metadata"
                    className="h-full w-full object-cover"
                    onError={() =>
                      setVideoNotice((prev) => ({ ...prev, pitch: true }))
                    }
                  >
                    <source
                      src="media/Faultline_Prize_Demo.mp4"
                      type="video/mp4"
                    />
                  </video>
                )}
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <p className="text-xs text-[#C6C2FC]">
                    1m 57s · Executive Narrative
                  </p>
                  <h3 className="mt-1 font-display text-xl text-white">
                    Agent FAULT Concept &amp; Market Story
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#B6BFBC]">
                    Short visual briefing illustrating hidden dependency convergence, stale citations, and fail-closed verification posture.
                  </p>
                </div>
                <div className="flex items-center gap-5 text-xs font-medium">
                  <a
                    href="media/Faultline_Prize_Demo.mp4"
                    download="Faultline_Prize_Demo.mp4"
                    className="inline-flex items-center gap-1.5 text-[#D5E6E3] hover:text-white transition-colors"
                  >
                    Download MP4
                    <Download className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href="https://x.com/misskhan/status/2134130092087324876"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#B6BFBC] hover:text-white transition-colors"
                  >
                    View Announcement on X
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-2">
            <div
              className="grid grid-cols-1 md:grid-cols-3 gap-4"
              role="tablist"
              aria-label="Embedded executive deck and benchmark replays"
            >
              {EMBEDDED_DOCS.map((doc) => {
                const isSelected = doc.id === activeDoc;
                const Icon = doc.id === "demo" ? ShieldCheck : FileText;
                return (
                  <button
                    key={doc.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveDoc(doc.id)}
                    className={`text-left rounded-lg border p-5 transition-colors flex flex-col justify-between gap-3 cursor-pointer ${
                      isSelected
                        ? "border-[#C6C2FC] bg-[#263532]"
                        : "border-[#313858] bg-[#222745] hover:border-[#5D736E]"
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <Icon className="h-5 w-5 text-[#C6C2FC]" />
                        <span className="text-[11px] font-mono text-[#A8B2AE]">
                          {doc.subtitle}
                        </span>
                      </div>
                      <h3 className="font-display text-lg text-white">
                        {doc.title}
                      </h3>
                      <p className="text-xs leading-relaxed text-[#B6BFBC]">
                        {doc.description}
                      </p>
                    </div>
                    <span className="text-xs font-medium text-[#C6C2FC]">
                      {isSelected ? "Viewing inline below" : "View inline below"}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="overflow-hidden rounded-lg border border-[#313858] bg-[#0F1412]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#313858] bg-[#1C2422] px-4 py-2.5 text-xs">
                <div className="flex items-center gap-2 text-[#E6ECEA]">
                  <span className="font-medium">{currentDoc.title}</span>
                  <span className="font-mono text-[#C6C2FC]">
                    {currentDoc.fileName}
                  </span>
                </div>
                <a
                  href={currentDoc.src}
                  download={currentDoc.fileName}
                  className="inline-flex items-center gap-1.5 rounded border border-[#455652] px-2.5 py-1 text-xs font-medium text-[#D5E6E3] hover:bg-[#2A3734] hover:text-white transition-colors"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </a>
              </div>

              {currentDoc.kind === "pdf" ? (
                <object
                  key={currentDoc.src}
                  data={currentDoc.src}
                  type="application/pdf"
                  className="h-[620px] w-full bg-[#111715]"
                  aria-label={currentDoc.title}
                >
                  <iframe
                    src={currentDoc.src}
                    title={currentDoc.title}
                    className="h-[620px] w-full border-0 bg-white"
                  />
                </object>
              ) : (
                <iframe
                  key={currentDoc.src}
                  src={currentDoc.src}
                  title={currentDoc.title}
                  className="h-[620px] w-full border-0 bg-[#0F1412]"
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 7. Final Executive CTA */}
      <section className="rounded-xl border border-[#E0E3DD] bg-white px-8 py-12 md:px-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div className="space-y-2 max-w-2xl">
          <h2 className="font-display text-3xl font-medium tracking-[-0.02em] text-[#191D37] [text-wrap:balance]">
            Evaluate Faultline on your own workflow requirements.
          </h2>
          <p className="text-sm text-[#494F6D]">
            Explore the interactive verification workbench or ask our advisor how to structure archives, prompts, and abstention gates for your industry.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenWorkbench}
            className="inline-flex items-center gap-2 rounded-md bg-[#474989] px-5 py-3 text-sm font-medium text-white hover:bg-[#37396F] transition-colors whitespace-nowrap cursor-pointer"
          >
            Launch Workbench
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onOpenChat}
            className="inline-flex items-center gap-2 rounded-md border border-[#CFD4CC] bg-[#F7F8FC] px-5 py-3 text-sm font-medium text-[#191D37] hover:bg-[#ECEFE9] transition-colors whitespace-nowrap cursor-pointer"
          >
            Consult Advisor
          </button>
        </div>
      </section>
    </div>
  );
}
