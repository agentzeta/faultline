import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  GitCompare,
  History,
  Play,
  RotateCcw,
  Search,
  ShieldCheck,
} from "lucide-react";
import {
  generateCorpus,
  type CorpusMode,
  type CorpusScale,
} from "../lib/faultlineCorpus";
import {
  runChunkedRagBaseline,
  runStrongDeterministicControl,
  type BaselineResult,
} from "../lib/faultlineBaselines";
import {
  computeGroundTruthPortfolioBreakdown,
  verifySavantRows,
  type EpistemicAuditReport,
  type SavantSubmittedRow,
  type VerifiedOrderAudit,
} from "../lib/epistemicVerifier";
import {
  applySingleDocIntervention,
  comparePairedIntervention,
} from "../lib/faultlineIntervention";
import {
  RECORDED_SEED19_BASELINE,
  RECORDED_SEED19_INTERVENED,
} from "../data/recordedSeed19";

export interface LiveRunResponse {
  complete: boolean;
  error?: string;
  model: string;
  label?: string;
  reasoningEffort: string;
  maxTokensRequested: number;
  finishReason: string;
  elapsedSeconds: number;
  usage: Record<string, unknown>;
  rawResponseText: string;
  diagnosticAssessment: string;
  strongControl: BaselineResult;
  ragBaseline: BaselineResult;
  audit: EpistemicAuditReport | null;
}

interface InterventionResponse {
  interventionMeta: {
    modifiedDocId: string;
    targetOrderId: string;
    originalTargetBackupTerminal: string | null;
    expectedNewBackupTerminal: string;
    originalTargetState: string;
    expectedNewTargetState: string;
    documentsModifiedCount: number;
    totalDocumentsCount: number;
  };
  intervenedRun: LiveRunResponse;
}

interface FaultlineSavantViewProps {
  externalTriggerCount: number;
}

const SAVED_RUNS_STORAGE_KEY = "faultline_preserved_runs_v1";

export function FaultlineSavantView({
  externalTriggerCount,
}: FaultlineSavantViewProps) {
  const [mode, setMode] = useState<CorpusMode>("faultline_enterprise");
  const [scale, setScale] = useState<CorpusScale>("demo");
  const [seed, setSeed] = useState<number>(19);
  const [reasoningEffort, setReasoningEffort] = useState<"low" | "high" | "max">("low");
  const [maxTokens, setMaxTokens] = useState<number>(32000);

  const [savedRuns, setSavedRuns] = useState<Record<string, LiveRunResponse>>(() => {
    try {
      const raw = localStorage.getItem(SAVED_RUNS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, LiveRunResponse>) : {};
    } catch {
      return {};
    }
  });

  const [liveLoading, setLiveLoading] = useState<boolean>(false);
  const [interventionLoading, setInterventionLoading] = useState<boolean>(false);
  const [exportLoading, setExportLoading] = useState<boolean>(false);
  const [networkError, setNetworkError] = useState<string | null>(null);

  const [intervenedResult, setIntervenedResult] = useState<InterventionResponse | null>(null);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [corpusQuery, setCorpusQuery] = useState<string>("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [resetNotice, setResetNotice] = useState<string | null>(null);
  const lastExternalTriggerRef = useRef<number>(0);

  const runKey = `${mode}-${scale}-seed${seed}`;
  const liveResult = savedRuns[runKey] ?? null;

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_RUNS_STORAGE_KEY, JSON.stringify(savedRuns));
    } catch {
      // Ignore storage quota limits on large demo transcripts
    }
  }, [savedRuns]);

  const corpus = useMemo(
    () => generateCorpus(mode, scale, seed),
    [mode, scale, seed]
  );

  const strongControl = useMemo(() => runStrongDeterministicControl(corpus), [corpus]);
  const ragBaseline = useMemo(() => runChunkedRagBaseline(corpus), [corpus]);
  const truthBreakdown = useMemo(
    () => computeGroundTruthPortfolioBreakdown(corpus),
    [corpus]
  );

  // Single-document intervention offline paired controls
  const intervention = useMemo(() => applySingleDocIntervention(corpus), [corpus]);
  const intervenedStrong = useMemo(
    () => runStrongDeterministicControl(intervention.intervenedCorpus),
    [intervention]
  );
  const intervenedRag = useMemo(
    () => runChunkedRagBaseline(intervention.intervenedCorpus),
    [intervention]
  );

  const activeAudit = liveResult?.audit ?? null;

  const pairedComparison = useMemo(
    () =>
      comparePairedIntervention({
        intervention,
        baselineStrong: strongControl,
        intervenedStrong,
        baselineRag: ragBaseline,
        intervenedRag,
        baselineSavant: activeAudit,
        intervenedSavant: intervenedResult?.intervenedRun.audit ?? null,
      }),
    [
      intervention,
      strongControl,
      intervenedStrong,
      ragBaseline,
      intervenedRag,
      activeAudit,
      intervenedResult,
    ]
  );

  const filteredDocs = useMemo(() => {
    const q = corpusQuery.trim().toLowerCase();
    if (!q) return corpus.documents.slice(0, 24);
    return corpus.documents
      .filter(
        (d) =>
          d.docId.toLowerCase().includes(q) ||
          d.docType.toLowerCase().includes(q) ||
          d.title.toLowerCase().includes(q) ||
          d.text.toLowerCase().includes(q)
      )
      .slice(0, 40);
  }, [corpus.documents, corpusQuery]);

  const runLiveSavant = async (overrideScale?: CorpusScale) => {
    const runScale = overrideScale ?? scale;
    const targetKey = `${mode}-${runScale}-seed${seed}`;
    if (overrideScale && overrideScale !== scale) {
      setScale(overrideScale);
    }
    setLiveLoading(true);
    setNetworkError(null);
    setResetNotice(null);

    try {
      const response = await fetch("/api/savant/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          scale: runScale,
          seed,
          reasoningEffort,
          maxTokens,
        }),
      });
      const data = (await response.json()) as LiveRunResponse;
      if (response.status === 400 && data.error && !data.usage) {
        setNetworkError(data.error);
        return;
      }
      setSavedRuns((prev) => ({ ...prev, [targetKey]: data }));
      if (data.audit?.rows[0]) {
        setExpandedOrderId(data.audit.rows[0].orderId);
      }
    } catch (err) {
      setNetworkError(
        err instanceof Error ? err.message : "Unable to reach /api/savant/run."
      );
    } finally {
      setLiveLoading(false);
    }
  };

  const runLiveIntervention = async () => {
    setInterventionLoading(true);
    setNetworkError(null);
    setResetNotice(null);
    try {
      const response = await fetch("/api/savant/intervention", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          scale,
          seed,
          reasoningEffort,
          maxTokens,
        }),
      });
      const data = (await response.json()) as InterventionResponse & { error?: string };
      if (response.status === 400 && data.error && !data.intervenedRun) {
        setNetworkError(data.error);
        return;
      }
      setIntervenedResult(data);
      setSavedRuns((prev) => ({
        ...prev,
        [`${runKey}-intervened`]: data.intervenedRun,
      }));
    } catch (err) {
      setNetworkError(
        err instanceof Error
          ? err.message
          : "Unable to reach /api/savant/intervention."
      );
    } finally {
      setInterventionLoading(false);
    }
  };

  const loadRecordedReplay = async () => {
    setLiveLoading(true);
    setNetworkError(null);
    setResetNotice(null);
    try {
      setMode("faultline_enterprise");
      setScale("demo");
      setSeed(19);

      // Pure client-side SHA-256 verification so GitHub Pages, Vercel, and local dev all work without a backend key
      const baseCorpus = generateCorpus("faultline_enterprise", "demo", 19);
      const localIntervention = applySingleDocIntervention(baseCorpus);
      const baseRows = JSON.parse(
        RECORDED_SEED19_BASELINE.rawResponseText
      ) as SavantSubmittedRow[];
      const intRows = JSON.parse(
        RECORDED_SEED19_INTERVENED.rawResponseText
      ) as SavantSubmittedRow[];

      const baseAudit = await verifySavantRows(baseCorpus, baseRows);
      const intAudit = await verifySavantRows(
        localIntervention.intervenedCorpus,
        intRows
      );

      const baselineRun: LiveRunResponse = {
        complete: true,
        model: "subq-savant-1.4",
        label: "Recorded Capture · faultline_enterprise-demo-seed19",
        reasoningEffort: "low",
        maxTokensRequested: 32000,
        finishReason: "stop",
        elapsedSeconds: RECORDED_SEED19_BASELINE.usage.elapsed_seconds,
        usage: RECORDED_SEED19_BASELINE.usage,
        rawResponseText: RECORDED_SEED19_BASELINE.rawResponseText,
        diagnosticAssessment: `Recorded SubQ Savant 1.4 capture (${RECORDED_SEED19_BASELINE.usage.elapsed_seconds}s, 58,624 cached prompt tokens). Endpoint match: ${baseAudit.exactTruthMatches}/${baseAudit.totalOrders}; strict status-checked pass: ${baseAudit.strictPolicyMatches}/${baseAudit.totalOrders} (${baseAudit.statusInconsistentCount} status-inconsistent, ${baseAudit.verifiedQuotesPct}% SHA-256 quote correspondence).`,
        strongControl: runStrongDeterministicControl(baseCorpus),
        ragBaseline: runChunkedRagBaseline(baseCorpus),
        audit: baseAudit,
      };

      const intervenedRun: LiveRunResponse = {
        complete: true,
        model: "subq-savant-1.4",
        label: "Recorded Capture · faultline_enterprise-demo-seed19-intervened",
        reasoningEffort: "low",
        maxTokensRequested: 32000,
        finishReason: "stop",
        elapsedSeconds: RECORDED_SEED19_INTERVENED.usage.elapsed_seconds,
        usage: RECORDED_SEED19_INTERVENED.usage,
        rawResponseText: RECORDED_SEED19_INTERVENED.rawResponseText,
        diagnosticAssessment: `Recorded SubQ Savant 1.4 post-intervention capture (${RECORDED_SEED19_INTERVENED.usage.elapsed_seconds}s). Endpoint match: ${intAudit.exactTruthMatches}/${intAudit.totalOrders}; strict status-checked pass: ${intAudit.strictPolicyMatches}/${intAudit.totalOrders} (${intAudit.statusInconsistentCount} orders marked resolved with a null terminal, ${intAudit.verifiedQuotesPct}% SHA-256 quote correspondence).`,
        strongControl: runStrongDeterministicControl(
          localIntervention.intervenedCorpus
        ),
        ragBaseline: runChunkedRagBaseline(localIntervention.intervenedCorpus),
        audit: intAudit,
      };

      const targetKey = "faultline_enterprise-demo-seed19";
      setSavedRuns((prev) => ({
        ...prev,
        [targetKey]: baselineRun,
        [`${targetKey}-intervened`]: intervenedRun,
      }));
      setIntervenedResult({
        interventionMeta: {
          modifiedDocId: localIntervention.modifiedDocId,
          targetOrderId: localIntervention.targetOrderId,
          originalTargetBackupTerminal:
            localIntervention.originalTargetBackupTerminal,
          expectedNewBackupTerminal: localIntervention.expectedNewBackupTerminal,
          originalTargetState: localIntervention.originalTargetState,
          expectedNewTargetState: localIntervention.expectedNewTargetState,
          documentsModifiedCount: localIntervention.documentsModifiedCount,
          totalDocumentsCount: localIntervention.totalDocumentsCount,
        },
        intervenedRun,
      });
      if (baselineRun.audit?.rows[0]) {
        setExpandedOrderId(baselineRun.audit.rows[0].orderId);
      }
    } catch (err) {
      setNetworkError(
        err instanceof Error ? err.message : "Unable to load recorded replay."
      );
    } finally {
      setLiveLoading(false);
    }
  };

  const resetAllRuns = () => {
    setSavedRuns({});
    setIntervenedResult(null);
    setExpandedOrderId(null);
    setCorpusQuery("");
    setNetworkError(null);
    try {
      localStorage.removeItem(SAVED_RUNS_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setResetNotice(
      "Reset complete: 0 Savant runs cached in browser memory. Click Load Recorded Seed-19 Replay or Run Live SubQ Savant 1.4."
    );
  };

  useEffect(() => {
    if (externalTriggerCount > lastExternalTriggerRef.current) {
      lastExternalTriggerRef.current = externalTriggerCount;
      if (!liveLoading) {
        void loadRecordedReplay();
      }
    }
  }, [externalTriggerCount]);

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Clipboard blocked
    }
  };

  const downloadFile = (filename: string, content: string, mime = "text/plain") => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadZip = async (includeSource: boolean, sourceOnly = false) => {
    setExportLoading(true);
    setNetworkError(null);
    try {
      if (sourceOnly) {
        const res = await fetch("/api/export/source-zip");
        if (!res.ok) throw new Error("Source ZIP export failed.");
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "faultline-enterprise-source.zip";
        a.click();
        URL.revokeObjectURL(url);
        return;
      }

      const res = await fetch("/api/export/artifacts-zip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          includeSource,
          runs: savedRuns,
          pairedComparison,
          interventionMeta: intervenedResult?.interventionMeta ?? {
            modifiedDocId: intervention.modifiedDocId,
            targetOrderId: intervention.targetOrderId,
            documentsModifiedCount: intervention.documentsModifiedCount,
            totalDocumentsCount: intervention.totalDocumentsCount,
          },
        }),
      });
      if (!res.ok) throw new Error("Artifacts ZIP export failed.");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = includeSource
        ? "faultline-enterprise-complete-bundle.zip"
        : "faultline-enterprise-artifacts.zip";
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setNetworkError(err instanceof Error ? err.message : "ZIP export error.");
    } finally {
      setExportLoading(false);
    }
  };

  const downloadBinaryEndpoint = async (endpoint: string, filename: string) => {
    setExportLoading(true);
    setNetworkError(null);
    try {
      const res = await fetch(endpoint, { credentials: "same-origin" });
      if (!res.ok) throw new Error(`Export failed (${res.status}).`);
      const contentType = res.headers.get("content-type") || "";
      if (contentType.includes("text/html")) {
        throw new Error("Download returned HTML instead of binary file. Refresh session and retry inside Workbench.");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setNetworkError(err instanceof Error ? err.message : "File export failed.");
    } finally {
      setExportLoading(false);
    }
  };

  const renderStatusLabel = (row: VerifiedOrderAudit) => {
    const statusBadge = !row.statusConsistent ? (
      <span className="ml-2 rounded border border-amber-300 bg-amber-50 px-1.5 py-0.5 font-mono text-[10px] font-medium text-amber-900">
        status={row.reportedStatus}
      </span>
    ) : null;

    if (row.savantStatus === "verified_match") {
      return (
        <span className="inline-flex items-center font-medium text-emerald-700">
          Verified Match{statusBadge}
        </span>
      );
    }
    if (row.savantStatus === "verified_abstain") {
      return (
        <span className="inline-flex items-center font-medium text-amber-700">
          Verified Abstain{statusBadge}
        </span>
      );
    }
    if (row.savantStatus === "demoted_unverified") {
      return (
        <span className="inline-flex items-center font-medium text-red-700">
          Demoted (Unverified){statusBadge}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center font-medium text-red-700">
        Mismatch{statusBadge}
      </span>
    );
  };

  const usageObj = (liveResult?.usage ?? {}) as Record<string, unknown>;
  const displayBreakdown = activeAudit
    ? {
        totalPortfolioUsd: activeAudit.totalPortfolioUsd,
        confirmedSharedAllTerminalsUsd: activeAudit.confirmedSharedAllTerminalsUsd,
        largestSingleTerminalHub: activeAudit.topConcentrationHub,
        largestSingleTerminalUsd: activeAudit.topConcentrationUsd,
        confirmedDiversifiedUsd: activeAudit.confirmedDiversifiedUsd,
        unresolvedExposureUsd: activeAudit.unresolvedExposureUsd,
        pctWithoutDemonstratedDiversification:
          activeAudit.pctWithoutDemonstratedDiversification,
        sourceLabel: "Verified Savant 1.4 Audit",
      }
    : {
        ...truthBreakdown,
        sourceLabel:
          "Pre-Audit Deterministic Corpus Ground Truth (0 Savant runs loaded)",
      };

  return (
    <div className="space-y-8">
      {import.meta.env.PROD && <p className="rounded-lg bg-indigo-50 p-4">Recorded study · Select Load Recorded Seed-19 Replay below. Live runs and ZIP generation require the local server. <a className="underline" href="showcase.html">View films and downloads</a></p>}
      <section id="controls" className="border-b border-slate-200 pb-6 space-y-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs font-medium text-slate-500">
              Faultline Enterprise · SubQ Savant 1.4 · Independent SHA-256 Correspondence Verifier
            </p>
            <h1 className="mt-1.5 text-2xl md:text-3xl font-semibold tracking-tight text-slate-900 [text-wrap:balance]">
              Single-Pass Portfolio Continuity & Concentration Verifier
            </h1>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Evaluates corporate M&A aliases, temporal signed-vs-draft amendments, and missing dispatches across multi-document portfolios—benchmarked fairly against a strong deterministic identifier control and chunked lexical RAG.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={resetAllRuns}
              title="Clear cached runs and reset to clean state"
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Runs
            </button>
            <button
              type="button"
              disabled={liveLoading}
              onClick={() => void loadRecordedReplay()}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-60 whitespace-nowrap"
            >
              <History className="h-3.5 w-3.5" />
              Load Recorded Seed-19 Replay
            </button>
            <button
              type="button"
              disabled={import.meta.env.PROD || exportLoading}
              onClick={() => void downloadZip(false, true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-60 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              Source ZIP
            </button>
            <button
              type="button"
              disabled={import.meta.env.PROD || exportLoading}
              onClick={() => void downloadZip(true, false)}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-60 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              Complete Bundle ZIP
            </button>
            <button
              type="button"
              disabled={import.meta.env.PROD || liveLoading}
              onClick={() => void runLiveSavant()}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#474989] px-4 py-2 text-xs font-medium text-white hover:bg-[#37396F] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="h-3.5 w-3.5" />
              {liveLoading ? "Running Savant 1.4..." : "Run Live SubQ Savant 1.4"}
            </button>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label htmlFor="corpus-mode" className="block text-xs font-medium text-slate-600">
                Archive Domain
              </label>
              <select
                id="corpus-mode"
                value={mode}
                onChange={(e) => setMode(e.target.value as CorpusMode)}
                className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-[#474989] focus:outline-none"
              >
                <option value="faultline_enterprise">Faultline Enterprise (Supply & M&A)</option>
                <option value="protocol_fault">ProtocolFault (Clinical & Regulatory)</option>
              </select>
            </div>

            <div>
              <label htmlFor="corpus-scale" className="block text-xs font-medium text-slate-600">
                Corpus Scale
              </label>
              <select
                id="corpus-scale"
                value={scale}
                onChange={(e) => setScale(e.target.value as CorpusScale)}
                className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-[#474989] focus:outline-none"
              >
                <option value="smoke">Smoke (84 docs · 6 orders · preserved)</option>
                <option value="demo">Demo (32 orders · seed 19 target)</option>
                <option value="large">Large (84 orders · extended archive)</option>
              </select>
            </div>

            <div>
              <label htmlFor="corpus-seed" className="block text-xs font-medium text-slate-600">
                Archive Seed
              </label>
              <input
                id="corpus-seed"
                type="number"
                value={seed}
                onChange={(e) => {
                  const n = parseInt(e.target.value, 10);
                  setSeed(Number.isFinite(n) ? n : 19);
                }}
                className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 tabular-nums focus:border-[#474989] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="reasoning-effort" className="block text-xs font-medium text-slate-600">
                Reasoning Effort
              </label>
              <select
                id="reasoning-effort"
                value={reasoningEffort}
                onChange={(e) =>
                  setReasoningEffort(e.target.value as "low" | "high" | "max")
                }
                className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-[#474989] focus:outline-none"
              >
                <option value="low">low (recommended)</option>
                <option value="high">high</option>
                <option value="max">max</option>
              </select>
            </div>

            <div>
              <label htmlFor="max-tokens" className="block text-xs font-medium text-slate-600">
                Max Completion Tokens
              </label>
              <input
                id="max-tokens"
                type="number"
                min={1024}
                max={64000}
                step={1024}
                value={maxTokens}
                onChange={(e) => {
                  const n = parseInt(e.target.value, 10);
                  setMaxTokens(Number.isFinite(n) ? n : 32000);
                }}
                className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 tabular-nums focus:border-[#474989] focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-3 text-xs text-slate-600">
            <div className="flex flex-wrap items-center gap-4 font-mono tabular-nums">
              <span>Documents: {corpus.documents.length.toLocaleString()}</span>
              <span>Orders: {corpus.orders.length.toLocaleString()}</span>
              <span>Bytes: {corpus.totalChars.toLocaleString()}</span>
              <span>Est. Tokens: ~{corpus.estimatedTokens.toLocaleString()}</span>
            </div>
            <span className="text-slate-500">
              Preserved runs stored per scale · No automatic retries
            </span>
          </div>
        </div>
      </section>

      {resetNotice && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900"
        >
          <span>{resetNotice}</span>
          <button
            type="button"
            onClick={() => setResetNotice(null)}
            className="text-xs font-medium text-emerald-800 hover:text-emerald-950"
          >
            Dismiss
          </button>
        </div>
      )}

      {networkError && (
        <div
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-900"
        >
          <span className="font-semibold">Configuration / Request Error: </span>
          {networkError}
        </div>
      )}

      {liveResult && !liveResult.complete && (
        <div
          role="alert"
          className="rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950 space-y-1"
        >
          <p className="font-semibold">
            Incomplete Run — No Score Issued ({liveResult.finishReason})
          </p>
          <p>{liveResult.diagnosticAssessment}</p>
        </div>
      )}

      {/* Portfolio Exposure Breakdown (Requirement 4) */}
      <section id="concentration" className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Portfolio Exposure Breakdown
            </h2>
            <p className="text-xs text-slate-500">
              Source: {displayBreakdown.sourceLabel} · Total Portfolio: $
              {displayBreakdown.totalPortfolioUsd.toLocaleString("en-US")}
            </p>
          </div>
          <span className="font-mono text-xs text-slate-600 tabular-nums">
            (Shared + Unresolved) / Total ={" "}
            {displayBreakdown.pctWithoutDemonstratedDiversification}%
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs text-slate-500">Confirmed Shared-Terminal (All Terminals)</p>
            <p className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
              ${displayBreakdown.confirmedSharedAllTerminalsUsd.toLocaleString("en-US")}
            </p>
          </div>

          <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs text-slate-500">Largest Single-Terminal Exposure</p>
            <p className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
              ${displayBreakdown.largestSingleTerminalUsd.toLocaleString("en-US")}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-600 truncate">
              {displayBreakdown.largestSingleTerminalHub || "None"}
            </p>
          </div>

          <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs text-slate-500">Confirmed Diversified Exposure</p>
            <p className="mt-1 font-mono text-lg font-semibold text-emerald-700 tabular-nums">
              ${displayBreakdown.confirmedDiversifiedUsd.toLocaleString("en-US")}
            </p>
          </div>

          <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs text-slate-500">Unresolved Exposure</p>
            <p className="mt-1 font-mono text-lg font-semibold text-amber-700 tabular-nums">
              ${displayBreakdown.unresolvedExposureUsd.toLocaleString("en-US")}
            </p>
          </div>

          <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs text-slate-500">Without Demonstrated Diversification</p>
            <p className="mt-1 font-mono text-lg font-semibold text-red-700 tabular-nums">
              {displayBreakdown.pctWithoutDemonstratedDiversification}%
            </p>
          </div>
        </div>
      </section>

      {/* Matched Control Benchmark Comparison (Requirement 5) */}
      <section id="benchmark" className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Strong Deterministic Control vs. Chunked RAG vs. SubQ Savant 1.4
            </h2>
            <p className="text-xs text-slate-500">
              Honest baseline comparison: the deterministic control resolves structured identifiers without artificial handicap; Savant 1.4 is evaluated independently without templates.
            </p>
          </div>
          {activeAudit && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
              <ShieldCheck className="h-4 w-4" />
              SHA-256 Correspondence Verified
            </span>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2.5 pr-4 font-medium">Evaluator</th>
                <th className="py-2.5 pr-4 font-medium text-right">Exact Match</th>
                <th className="py-2.5 pr-4 font-medium text-right">Accuracy</th>
                <th className="py-2.5 pr-4 font-medium text-right">Verified Citations</th>
                <th className="py-2.5 pr-4 font-medium text-right">Elapsed</th>
                <th className="py-2.5 font-medium">Scope & Observations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <tr>
                <td className="py-3 pr-4 font-medium text-slate-900">
                  {strongControl.name}
                </td>
                <td className="py-3 pr-4 text-right font-mono tabular-nums text-slate-900">
                  {strongControl.exactMatches}/{strongControl.totalOrders}
                </td>
                <td className="py-3 pr-4 text-right font-mono tabular-nums font-semibold text-emerald-700">
                  {strongControl.accuracyPct}%
                </td>
                <td className="py-3 pr-4 text-right font-mono tabular-nums text-slate-600">
                  Rule-matched
                </td>
                <td className="py-3 pr-4 text-right font-mono tabular-nums text-slate-600">
                  {strongControl.elapsedMs} ms
                </td>
                <td className="py-3 text-slate-600">{strongControl.notes}</td>
              </tr>

              <tr>
                <td className="py-3 pr-4 font-medium text-slate-900">
                  {ragBaseline.name}
                </td>
                <td className="py-3 pr-4 text-right font-mono tabular-nums text-slate-700">
                  {ragBaseline.exactMatches}/{ragBaseline.totalOrders}
                </td>
                <td className="py-3 pr-4 text-right font-mono tabular-nums font-semibold text-amber-700">
                  {ragBaseline.accuracyPct}%
                </td>
                <td className="py-3 pr-4 text-right font-mono tabular-nums text-slate-500">
                  Unverified
                </td>
                <td className="py-3 pr-4 text-right font-mono tabular-nums text-slate-600">
                  {ragBaseline.elapsedMs} ms
                </td>
                <td className="py-3 text-slate-600">{ragBaseline.notes}</td>
              </tr>

              <tr className="bg-slate-50/70">
                <td className="py-3 pr-4 font-semibold text-slate-900">
                  SubQ Savant 1.4 + ValidityContract
                </td>
                <td className="py-3 pr-4 text-right font-mono tabular-nums text-slate-900">
                  {activeAudit
                    ? `${activeAudit.exactTruthMatches}/${activeAudit.totalOrders}`
                    : liveResult && !liveResult.complete
                    ? "Not scored"
                    : "Pending"}
                </td>
                <td className="py-3 pr-4 text-right font-mono tabular-nums font-semibold text-[#474989]">
                  {activeAudit
                    ? `${activeAudit.accuracyPct}%`
                    : liveResult && !liveResult.complete
                    ? liveResult.finishReason
                    : "Awaiting run"}
                </td>
                <td className="py-3 pr-4 text-right font-mono tabular-nums text-slate-900">
                  {activeAudit
                    ? `${activeAudit.verifiedQuotesPct}% (${activeAudit.verifiedQuotesCount}/${activeAudit.totalQuotedSlots})`
                    : "—"}
                </td>
                <td className="py-3 pr-4 text-right font-mono tabular-nums text-slate-700">
                  {liveResult ? `${liveResult.elapsedSeconds} s` : "—"}
                </td>
                <td className="py-3 text-slate-700">
                  {activeAudit
                    ? `Completed at reasoning_effort=${liveResult?.reasoningEffort}; Strict status-checked pass: ${activeAudit.strictPolicyMatches}/${activeAudit.totalOrders} (${activeAudit.statusInconsistentCount} status-inconsistent, ${activeAudit.demotedUnverifiedCount} demoted).`
                    : liveResult && !liveResult.complete
                    ? liveResult.error
                    : "Click Run Live SubQ Savant 1.4 to record actual accuracy, citations, and latency."}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Single-Document Intervention Experiment (Requirement 6) */}
      <section id="intervention" className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Single-Document Intervention Experiment (Paired Comparison)
            </h2>
            <p className="text-xs text-slate-500">
              Promotes exactly 1 draft notice ({intervention.modifiedDocId}) to executed status while preserving all other{" "}
              {(intervention.totalDocumentsCount - 1).toLocaleString()} records unchanged, then measures target update vs. non-target regression.
            </p>
          </div>
          <button
            type="button"
            disabled={import.meta.env.PROD || interventionLoading}
            onClick={() => void runLiveIntervention()}
            className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <GitCompare className="h-3.5 w-3.5" />
            {interventionLoading ? "Running Paired Intervention..." : "Run Live Savant Intervention"}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
          <div className="rounded-md border border-slate-200 bg-slate-50 p-3.5 space-y-1.5">
            <p className="font-semibold text-slate-700">
              Before ({intervention.modifiedDocId} · Unsigned Draft)
            </p>
            <p className="font-mono text-[11px] text-slate-600 leading-relaxed">
              {intervention.originalDocText}
            </p>
          </div>
          <div className="rounded-md border border-slate-200 bg-slate-50 p-3.5 space-y-1.5">
            <p className="font-semibold text-slate-900">
              After ({intervention.modifiedDocId} · Countersigned Executed)
            </p>
            <p className="font-mono text-[11px] text-slate-800 leading-relaxed">
              {intervention.intervenedDocText}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-4 font-medium">System Under Test</th>
                <th className="py-2 pr-4 font-medium">
                  Target Order ({pairedComparison.targetOrderId}) Updated?
                </th>
                <th className="py-2 pr-4 font-medium text-right">
                  Unrelated terminal pairs regressed
                </th>
                <th className="py-2 font-medium">Expected Transition</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <tr>
                <td className="py-2.5 pr-4 font-medium text-slate-900">
                  Strong Deterministic Control
                </td>
                <td className="py-2.5 pr-4 font-mono">
                  {pairedComparison.strongControlTargetUpdated ? (
                    <span className="text-emerald-700 font-semibold">Yes (Updated)</span>
                  ) : (
                    <span className="text-red-700 font-semibold">No</span>
                  )}
                </td>
                <td className="py-2.5 pr-4 text-right font-mono tabular-nums text-slate-900">
                  {pairedComparison.strongControlUnrelatedRegressions} /{" "}
                  {corpus.orders.length - 1}
                </td>
                <td className="py-2.5 text-slate-600">
                  {intervention.originalTargetState} → {intervention.expectedNewTargetState} (
                  {intervention.expectedNewBackupTerminal})
                </td>
              </tr>

              <tr>
                <td className="py-2.5 pr-4 font-medium text-slate-900">
                  Chunked Top-K Lexical RAG
                </td>
                <td className="py-2.5 pr-4 font-mono">
                  {pairedComparison.ragTargetUpdated ? (
                    <span className="text-emerald-700 font-semibold">Yes</span>
                  ) : (
                    <span className="text-amber-700 font-semibold">No (Missed)</span>
                  )}
                </td>
                <td className="py-2.5 pr-4 text-right font-mono tabular-nums text-slate-900">
                  {pairedComparison.ragUnrelatedRegressions} / {corpus.orders.length - 1}
                </td>
                <td className="py-2.5 text-slate-600">
                  Single-doc text shift inside 2,500-char chunk retrieval window
                </td>
              </tr>

              <tr className="bg-slate-50/70">
                <td className="py-2.5 pr-4 font-semibold text-slate-900">
                  SubQ Savant 1.4 (Paired Live)
                </td>
                <td className="py-2.5 pr-4 font-mono">
                  {pairedComparison.savantTargetUpdated === null ? (
                    <span className="text-slate-500">Run baseline & intervention</span>
                  ) : pairedComparison.savantTargetUpdated ? (
                    <span className="text-emerald-700 font-semibold">Yes (Updated)</span>
                  ) : (
                    <span className="text-red-700 font-semibold">No</span>
                  )}
                </td>
                <td className="py-2.5 pr-4 text-right font-mono tabular-nums text-slate-900">
                  {pairedComparison.savantTargetUpdated === null
                    ? "—"
                    : `${pairedComparison.savantUnrelatedRegressions} / ${pairedComparison.savantUnrelatedTotal}`}
                </td>
                <td className="py-2.5 text-slate-700">
                  {pairedComparison.savantSharedDeltaUsd !== null
                    ? `Shared Δ: $${pairedComparison.savantSharedDeltaUsd.toLocaleString("en-US")} · Diversified Δ: +$${(pairedComparison.savantDiversifiedDeltaUsd ?? 0).toLocaleString("en-US")}`
                    : "Measures decision invariance across non-target orders"}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Provenance Ledger */}
      {activeAudit && (
        <section id="provenance" className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Epistemic Provenance & Abstention Ledger
              </h2>
              <p className="text-xs text-slate-500 font-mono">
                Corpus SHA-256: {activeAudit.corpusDigestSha256.slice(0, 16)}… · Strict Policy: {activeAudit.strictPolicyMatches}/{activeAudit.totalOrders} · Status Inconsistent: {activeAudit.statusInconsistentCount} · scientific_validity: not_evaluated
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                downloadFile(
                  `audit-${runKey}.json`,
                  JSON.stringify(activeAudit, null, 2),
                  "application/json"
                )
              }
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              Download audit.json
            </button>
          </div>

          <div className="divide-y divide-slate-200 border border-slate-200 rounded-md">
            {activeAudit.rows.map((row) => {
              const open = expandedOrderId === row.orderId;
              return (
                <div key={row.orderId} className="bg-white">
                  <button
                    type="button"
                    onClick={() => setExpandedOrderId(open ? null : row.orderId)}
                    className="w-full px-4 py-3 flex items-center justify-between gap-4 text-left hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {open ? (
                        <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
                      )}
                      <span className="font-mono text-xs font-semibold text-slate-900 shrink-0">
                        {row.orderId}
                      </span>
                      <span className="text-xs text-slate-700 truncate">
                        {row.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs shrink-0">
                      <span className="font-mono tabular-nums text-slate-700">
                        ${row.exposureUsd.toLocaleString("en-US")}
                      </span>
                      {renderStatusLabel(row)}
                    </div>
                  </button>

                  {open && (
                    <div className="border-t border-slate-200 bg-slate-50 px-4 py-4 space-y-3 text-xs">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="rounded border border-slate-200 bg-white p-3 space-y-1.5">
                          <p className="font-semibold text-slate-900">
                            Primary · {row.resolvedTerminalPrimary ?? "ABSTAINED (null)"}
                          </p>
                          <p className="text-slate-600">
                            Signed Doc:{" "}
                            <span className="font-mono text-slate-900">
                              {row.primaryReceipt.docId ?? "null"}
                            </span>{" "}
                            · Correspondence:{" "}
                            <span className="font-mono">
                              {row.primaryReceipt.correspondenceStatus}
                            </span>
                          </p>
                          {row.primaryReceipt.quote && (
                            <p className="font-mono text-[11px] text-slate-700 bg-slate-50 p-2 rounded border border-slate-200">
                              "{row.primaryReceipt.quote}"
                            </p>
                          )}
                          {row.primaryDispatchReceipt.quote && (
                            <p className="font-mono text-[11px] text-slate-700 bg-slate-50 p-2 rounded border border-slate-200">
                              Dispatch ({row.primaryDispatchReceipt.docId}): "
                              {row.primaryDispatchReceipt.quote}"
                            </p>
                          )}
                        </div>

                        <div className="rounded border border-slate-200 bg-white p-3 space-y-1.5">
                          <p className="font-semibold text-slate-900">
                            Backup · {row.resolvedTerminalBackup ?? "ABSTAINED (null)"}
                          </p>
                          <p className="text-slate-600">
                            Signed Doc:{" "}
                            <span className="font-mono text-slate-900">
                              {row.backupReceipt.docId ?? "null"}
                            </span>{" "}
                            · Correspondence:{" "}
                            <span className="font-mono">
                              {row.backupReceipt.correspondenceStatus}
                            </span>
                          </p>
                          {row.backupReceipt.quote && (
                            <p className="font-mono text-[11px] text-slate-700 bg-slate-50 p-2 rounded border border-slate-200">
                              "{row.backupReceipt.quote}"
                            </p>
                          )}
                          {row.backupDispatchReceipt.quote && (
                            <p className="font-mono text-[11px] text-slate-700 bg-slate-50 p-2 rounded border border-slate-200">
                              Dispatch ({row.backupDispatchReceipt.docId}): "
                              {row.backupDispatchReceipt.quote}"
                            </p>
                          )}
                        </div>
                      </div>

                      {row.abstentionReason && (
                        <p className="font-mono text-xs text-amber-800">
                          Abstention / Audit Note: {row.abstentionReason}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Telemetry, Artifacts Export & Raw Outputs */}
      <section id="diagnostics" className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Generation Telemetry & Artefact Export
            </h2>
            <p className="text-xs text-slate-500">
              Preserves actual token counts, latency, completion status, raw response, and smoke 84-document corpus artefacts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={import.meta.env.PROD || exportLoading}
              onClick={() => void downloadZip(false, false)}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              Export Smoke + Run Artefacts ZIP
            </button>
            <button
              type="button"
              disabled={import.meta.env.PROD || exportLoading}
              onClick={() =>
                void downloadBinaryEndpoint(
                  "/api/export/faultline-v2-zip",
                  "faultline-v2-repo.zip"
                )
              }
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              Full Repo + Videos ZIP
            </button>
            <button
              type="button"
              disabled={import.meta.env.PROD || exportLoading}
              onClick={() =>
                void downloadBinaryEndpoint(
                  "/api/export/demo-video",
                  "Faultline_Hackathon_Demo.mp4"
                )
              }
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              Hackathon Demo (.mp4)
            </button>
            <button
              type="button"
              disabled={import.meta.env.PROD || exportLoading}
              onClick={() =>
                void downloadBinaryEndpoint(
                  "/api/export/pitch-video",
                  "Faultline_Prize_Demo.mp4"
                )
              }
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              FAULT Pitch (.mp4)
            </button>
            {liveResult && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    downloadFile(
                      `usage-${runKey}.json`,
                      JSON.stringify(liveResult.usage, null, 2),
                      "application/json"
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
                >
                  <Download className="h-3.5 w-3.5" />
                  usage.json
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadFile(
                      `response-${runKey}.txt`,
                      liveResult.rawResponseText || "",
                      "text/plain"
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
                >
                  <Download className="h-3.5 w-3.5" />
                  response.txt
                </button>
              </>
            )}
          </div>
        </div>

        {!liveResult ? (
          <div className="rounded-md border border-slate-200 bg-slate-50 p-6 text-xs text-slate-600">
            No live SubQ Savant 1.4 response cached for{" "}
            <span className="font-mono font-semibold text-slate-900">{runKey}</span>. Set{" "}
            <span className="font-mono font-semibold text-slate-900">SUBQ_API_KEY</span> in{" "}
            <span className="font-medium">Settings &gt; Secrets</span> and click{" "}
            <span className="font-medium">Run Live SubQ Savant 1.4</span> to capture raw response, token counts, latency, and verified scores.
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
              <div className="rounded border border-slate-200 bg-slate-50 p-3">
                <p className="text-slate-500">finish_reason</p>
                <p className="mt-1 font-mono font-semibold text-slate-900">
                  {liveResult.finishReason}
                </p>
              </div>
              <div className="rounded border border-slate-200 bg-slate-50 p-3">
                <p className="text-slate-500">reasoning_effort</p>
                <p className="mt-1 font-mono font-semibold text-slate-900">
                  {liveResult.reasoningEffort}
                </p>
              </div>
              <div className="rounded border border-slate-200 bg-slate-50 p-3">
                <p className="text-slate-500">prompt_tokens</p>
                <p className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
                  {typeof usageObj.prompt_tokens === "number"
                    ? usageObj.prompt_tokens.toLocaleString()
                    : "—"}
                </p>
              </div>
              <div className="rounded border border-slate-200 bg-slate-50 p-3">
                <p className="text-slate-500">completion_tokens</p>
                <p className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
                  {typeof usageObj.completion_tokens === "number"
                    ? usageObj.completion_tokens.toLocaleString()
                    : "—"}
                </p>
              </div>
              <div className="rounded border border-slate-200 bg-slate-50 p-3">
                <p className="text-slate-500">reasoning_tokens</p>
                <p className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
                  {typeof usageObj.reasoning_tokens === "number"
                    ? usageObj.reasoning_tokens.toLocaleString()
                    : "—"}
                </p>
              </div>
              <div className="rounded border border-slate-200 bg-slate-50 p-3">
                <p className="text-slate-500">elapsed</p>
                <p className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
                  {liveResult.elapsedSeconds} s
                </p>
              </div>
            </div>

            <div className="rounded-md border border-slate-200 bg-slate-50 p-3 text-xs text-slate-800">
              <span className="font-semibold">Diagnostic Assessment: </span>
              {liveResult.diagnosticAssessment}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-medium text-slate-600">
                    Visible Response Text ({liveResult.rawResponseText.length.toLocaleString()} chars)
                  </span>
                  <button
                    type="button"
                    onClick={() => copyText("raw-resp", liveResult.rawResponseText)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900"
                  >
                    {copiedId === "raw-resp" ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
                <pre className="h-72 overflow-auto whitespace-pre-wrap rounded-md border border-slate-200 bg-slate-900 p-3 font-mono text-[11px] leading-relaxed text-slate-100">
                  {liveResult.rawResponseText || "(empty visible output)"}
                </pre>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-medium text-slate-600">usage.json</span>
                  <button
                    type="button"
                    onClick={() =>
                      copyText("usage-json", JSON.stringify(liveResult.usage, null, 2))
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900"
                  >
                    {copiedId === "usage-json" ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
                <pre className="h-72 overflow-auto whitespace-pre-wrap rounded-md border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] leading-relaxed text-slate-800">
                  {JSON.stringify(liveResult.usage, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Unmodified Corpus Inspector */}
      <section id="corpus" className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Unmodified Source Archive Explorer
            </h2>
            <p className="text-xs text-slate-500">
              Inspect the exact shuffled archive sent inside &lt;CORPUS&gt; without ground-truth labels.
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="search"
              value={corpusQuery}
              onChange={(e) => setCorpusQuery(e.target.value)}
              placeholder="Search doc ID, alias, corridor..."
              aria-label="Search archive documents"
              className="w-full rounded-md border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="max-h-96 overflow-auto divide-y divide-slate-200 border border-slate-200 rounded-md">
          {filteredDocs.map((doc) => (
            <div key={doc.docId} className="p-3.5 text-xs space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono font-semibold text-slate-900">
                  {doc.docId} · {doc.title}
                </span>
                <span className="text-slate-500">{doc.docType}</span>
              </div>
              <p className="font-mono text-[11px] text-slate-700 leading-relaxed">
                {doc.text}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
