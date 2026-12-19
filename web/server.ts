import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import JSZip from "jszip";
import {
  generateCorpus,
  type CorpusMode,
  type CorpusScale,
  type GeneratedCorpus,
} from "./src/lib/faultlineCorpus.ts";
import {
  runChunkedRagBaseline,
  runStrongDeterministicControl,
} from "./src/lib/faultlineBaselines.ts";
import {
  computeGroundTruthPortfolioBreakdown,
  verifySavantRows,
  type SavantSubmittedRow,
} from "./src/lib/epistemicVerifier.ts";
import { applySingleDocIntervention } from "./src/lib/faultlineIntervention.ts";
import {
  SAVANT_SYSTEM_PROMPT,
  buildSavantUserPrompt,
} from "./src/lib/savantPrompt.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === "production";

async function executeSavantSingleAttempt(params: {
  corpus: GeneratedCorpus;
  subqKey: string;
  reasoningEffort: "low" | "high" | "max";
  maxTokens: number;
  label: string;
}) {
  const { corpus, subqKey, reasoningEffort, maxTokens, label } = params;
  const strongControl = runStrongDeterministicControl(corpus);
  const ragBaseline = runChunkedRagBaseline(corpus);
  const userPrompt = buildSavantUserPrompt(corpus);
  const startedAt = Date.now();

  try {
    // Single request only — never automatically retry failed requests
    const upstream = await fetch("https://api.subq.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${subqKey}`,
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(300_000),
      body: JSON.stringify({
        model: "subq-savant-1.4",
        reasoning_effort: reasoningEffort,
        stream: true,
        max_tokens: maxTokens,
        messages: [
          { role: "system", content: SAVANT_SYSTEM_PROMPT },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!upstream.ok) {
      const errText = await upstream.text().catch(() => "");
      const elapsedSeconds = Number(((Date.now() - startedAt) / 1000).toFixed(2));
      return {
        httpStatus: upstream.status,
        payload: {
          complete: false,
          error: `SubQ API HTTP ${upstream.status}${errText ? `: ${errText.slice(0, 400)}` : ""}`,
          model: "subq-savant-1.4",
          label,
          reasoningEffort,
          maxTokensRequested: maxTokens,
          elapsedSeconds,
          finishReason: "http_error",
          usage: {},
          rawResponseText: "",
          diagnosticAssessment: `Upstream rejected request with HTTP ${upstream.status}. Verify SUBQ_API_KEY, model access, and max_tokens=${maxTokens} support.`,
          strongControl,
          ragBaseline,
          audit: null,
        },
      };
    }

    const contentType = upstream.headers.get("content-type") || "";
    let rawText = "";
    let usage: Record<string, unknown> = {};
    let finishReason: string | null = null;
    let sawDone = false;
    let streamError: string | null = null;

    if (contentType.includes("application/json")) {
      const data = (await upstream.json()) as {
        choices?: Array<{
          message?: { content?: string };
          finish_reason?: string;
        }>;
        usage?: Record<string, unknown>;
      };
      const choice = data.choices?.[0];
      finishReason = choice?.finish_reason ?? null;
      rawText = choice?.message?.content ?? "";
      usage = data.usage ?? {};
    } else {
      if (!upstream.body) {
        return {
          httpStatus: 502,
          payload: {
            complete: false,
            error: "SubQ stream returned empty body.",
            model: "subq-savant-1.4",
            label,
            reasoningEffort,
            maxTokensRequested: maxTokens,
            finishReason: "empty_stream",
            elapsedSeconds: Number(((Date.now() - startedAt) / 1000).toFixed(2)),
            usage: {},
            rawResponseText: "",
            diagnosticAssessment: "Stream returned empty body.",
            strongControl,
            ragBaseline,
            audit: null,
          },
        };
      }

      const reader = upstream.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      const chunks: string[] = [];

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() ?? "";

        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line.startsWith("data:")) continue;
          const payload = line.slice(5).trim();
          if (!payload) continue;
          if (payload === "[DONE]") {
            sawDone = true;
            continue;
          }
          const evt = JSON.parse(payload) as {
            error?: { message?: string };
            usage?: Record<string, unknown>;
            choices?: Array<{
              delta?: { content?: string };
              finish_reason?: string | null;
            }>;
          };
          if (evt.error) {
            streamError = evt.error.message || "SubQ SSE stream returned an error.";
            continue;
          }
          if (evt.usage) usage = evt.usage;
          for (const c of evt.choices ?? []) {
            if (c.delta?.content) chunks.push(c.delta.content);
            if (c.finish_reason) finishReason = c.finish_reason;
          }
        }
      }
      rawText = chunks.join("");
    }

    const elapsedSeconds = Number(((Date.now() - startedAt) / 1000).toFixed(2));
    const completionDetails = (usage.completion_tokens_details ?? {}) as Record<
      string,
      unknown
    >;
    const reasoningTokens =
      typeof usage.reasoning_tokens === "number"
        ? usage.reasoning_tokens
        : typeof completionDetails.reasoning_tokens === "number"
        ? completionDetails.reasoning_tokens
        : null;
    const completionTokens =
      typeof usage.completion_tokens === "number" ? usage.completion_tokens : null;

    const usageRecord = {
      model: "subq-savant-1.4",
      label,
      scale: corpus.scale,
      mode: corpus.mode,
      seed: corpus.seed,
      reasoning_effort: reasoningEffort,
      max_tokens_requested: maxTokens,
      finish_reason: finishReason,
      saw_done: sawDone,
      elapsed_seconds: elapsedSeconds,
      prompt_tokens: typeof usage.prompt_tokens === "number" ? usage.prompt_tokens : null,
      completion_tokens: completionTokens,
      reasoning_tokens: reasoningTokens,
      total_tokens: typeof usage.total_tokens === "number" ? usage.total_tokens : null,
      raw_usage: usage,
    };

    if (
      streamError ||
      finishReason === "length" ||
      finishReason === "content_filter" ||
      (!sawDone && finishReason !== "stop")
    ) {
      const reasonTag = streamError
        ? "stream_error"
        : finishReason ?? "incomplete_stream";
      const diagnosticAssessment =
        finishReason === "length"
          ? `Generation stopped at finish_reason=length under max_tokens=${maxTokens} and reasoning_effort=${reasoningEffort}. Partial output (${rawText.length.toLocaleString()} chars) preserved; no score issued. completion_tokens=${completionTokens ?? "unknown"}, reasoning_tokens=${reasoningTokens ?? "unknown"}.`
          : `Stream terminated before clean stop (finish_reason=${reasonTag}, sawDone=${sawDone}). Partial output (${rawText.length.toLocaleString()} chars) preserved; fail-closed with no score issued.`;

      return {
        httpStatus: 200,
        payload: {
          complete: false,
          error:
            streamError ||
            `Incomplete SubQ stream (finish_reason=${reasonTag}). Fail-closed: no score issued.`,
          model: "subq-savant-1.4",
          label,
          reasoningEffort,
          maxTokensRequested: maxTokens,
          finishReason: reasonTag,
          elapsedSeconds,
          usage: usageRecord,
          rawResponseText: rawText,
          diagnosticAssessment,
          strongControl,
          ragBaseline,
          audit: null,
        },
      };
    }

    let cleaned = rawText.trim();
    if (cleaned.startsWith("```")) {
      cleaned = cleaned
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/, "")
        .trim();
    }

    let parsedObj: { orders?: SavantSubmittedRow[] } | SavantSubmittedRow[];
    try {
      parsedObj = JSON.parse(cleaned) as
        | { orders?: SavantSubmittedRow[] }
        | SavantSubmittedRow[];
    } catch {
      return {
        httpStatus: 200,
        payload: {
          complete: false,
          error:
            "SubQ Savant response finished cleanly but was not valid JSON. Fail-closed: no score issued.",
          model: "subq-savant-1.4",
          label,
          reasoningEffort,
          maxTokensRequested: maxTokens,
          finishReason: finishReason ?? "stop",
          elapsedSeconds,
          usage: usageRecord,
          rawResponseText: rawText,
          diagnosticAssessment:
            "Model completed without truncation, but output failed strict JSON parsing. Do not score malformed output.",
          strongControl,
          ragBaseline,
          audit: null,
        },
      };
    }

    const rows = Array.isArray(parsedObj)
      ? parsedObj
      : Array.isArray(parsedObj.orders)
      ? parsedObj.orders
      : [];

    if (rows.length === 0) {
      return {
        httpStatus: 200,
        payload: {
          complete: false,
          error: "Parsed JSON contained zero order rows. Fail-closed: no score issued.",
          model: "subq-savant-1.4",
          label,
          reasoningEffort,
          maxTokensRequested: maxTokens,
          finishReason: finishReason ?? "stop",
          elapsedSeconds,
          usage: usageRecord,
          rawResponseText: rawText,
          diagnosticAssessment:
            "JSON parsed, but schema did not contain a non-empty array or { orders: [...] } list.",
          strongControl,
          ragBaseline,
          audit: null,
        },
      };
    }

    const audit = await verifySavantRows(corpus, rows);
    const diagnosticAssessment = `Complete stop achieved (finish_reason=${finishReason ?? "stop"}) in ${elapsedSeconds}s at reasoning_effort=${reasoningEffort}, max_tokens=${maxTokens}. Verified ${audit.exactTruthMatches}/${audit.totalOrders} orders (${audit.verifiedQuotesPct}% SHA-256 quote correspondence).`;

    return {
      httpStatus: 200,
      payload: {
        complete: true,
        model: "subq-savant-1.4",
        label,
        reasoningEffort,
        maxTokensRequested: maxTokens,
        finishReason: finishReason ?? "stop",
        elapsedSeconds,
        usage: usageRecord,
        rawResponseText: rawText,
        diagnosticAssessment,
        strongControl,
        ragBaseline,
        audit,
      },
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "SubQ Savant request failed.";
    const elapsedSeconds = Number(((Date.now() - startedAt) / 1000).toFixed(2));
    return {
      httpStatus: 502,
      payload: {
        complete: false,
        error: message,
        model: "subq-savant-1.4",
        label,
        reasoningEffort,
        maxTokensRequested: maxTokens,
        finishReason: "network_or_timeout_error",
        elapsedSeconds,
        usage: {},
        rawResponseText: "",
        diagnosticAssessment: `Request failed after ${elapsedSeconds}s without automatic retry: ${message}`,
        strongControl,
        ragBaseline,
        audit: null,
      },
    };
  }
}

function addSourceTreeToZip(zip: JSZip, rootDir: string, prefix = "") {
  const EXCLUDE_DIRS = new Set(["node_modules", "dist", ".git", ".aistudio", "runs"]);
  const EXCLUDE_FILES = new Set([".env", ".env.local", ".env.production", ".env.development"]);

  const entries = fs.readdirSync(rootDir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (EXCLUDE_DIRS.has(entry.name)) continue;
      addSourceTreeToZip(
        zip,
        path.join(rootDir, entry.name),
        prefix ? `${prefix}/${entry.name}` : entry.name
      );
    } else if (entry.isFile()) {
      if (EXCLUDE_FILES.has(entry.name) || entry.name.startsWith(".env.")) {
        if (entry.name !== ".env.example") continue;
      }
      if (entry.name.endsWith(".key") || entry.name.endsWith(".pem")) continue;
      const fullPath = path.join(rootDir, entry.name);
      const relPath = prefix ? `${prefix}/${entry.name}` : entry.name;
      zip.file(relPath, fs.readFileSync(fullPath));
    }
  }
}

function addSmokeCorpusArtifactsToZip(folder: JSZip) {
  const smoke = generateCorpus("faultline_enterprise", "smoke", 19);
  const breakdown = computeGroundTruthPortfolioBreakdown(smoke);
  const strong = runStrongDeterministicControl(smoke);
  const rag = runChunkedRagBaseline(smoke);

  folder.file("corpus.json", JSON.stringify(smoke.documents, null, 2));
  folder.file("corpus.txt", smoke.archiveText);
  folder.file("ground_truth.json", JSON.stringify(smoke.orders, null, 2));
  folder.file("portfolio_breakdown.json", JSON.stringify(breakdown, null, 2));
  folder.file("strong_control.json", JSON.stringify(strong, null, 2));
  folder.file("rag_baseline.json", JSON.stringify(rag, null, 2));
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "25mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      subqConfigured: Boolean(
        process.env.SUBQ_API_KEY &&
          process.env.SUBQ_API_KEY !== "MY_SUBQ_API_KEY"
      ),
    });
  });

  app.post("/api/savant/run", async (req, res) => {
    const subqKey = process.env.SUBQ_API_KEY?.trim();
    if (!subqKey || subqKey === "MY_SUBQ_API_KEY") {
      res.status(400).json({
        error:
          "SUBQ_API_KEY is not configured. Add SUBQ_API_KEY in Settings > Secrets (or .env locally) to run live SubQ Savant 1.4 audits.",
      });
      return;
    }

    const body = req.body as {
      mode?: CorpusMode;
      scale?: CorpusScale;
      seed?: number;
      reasoningEffort?: "low" | "high" | "max";
      maxTokens?: number;
    };

    const mode: CorpusMode =
      body.mode === "protocol_fault" ? "protocol_fault" : "faultline_enterprise";
    const scale: CorpusScale =
      body.scale === "large" ? "large" : body.scale === "demo" ? "demo" : "smoke";
    const seed = Number.isFinite(body.seed) ? Number(body.seed) : 19;
    const reasoningEffort =
      body.reasoningEffort === "high" || body.reasoningEffort === "max"
        ? body.reasoningEffort
        : "low";
    const maxTokens =
      typeof body.maxTokens === "number" && body.maxTokens >= 1024 && body.maxTokens <= 64000
        ? Math.floor(body.maxTokens)
        : 32000;

    const corpus = generateCorpus(mode, scale, seed);
    const result = await executeSavantSingleAttempt({
      corpus,
      subqKey,
      reasoningEffort,
      maxTokens,
      label: `${mode}-${scale}-seed${seed}`,
    });

    res.status(result.httpStatus).json(result.payload);
  });

  app.post("/api/savant/intervention", async (req, res) => {
    const subqKey = process.env.SUBQ_API_KEY?.trim();
    if (!subqKey || subqKey === "MY_SUBQ_API_KEY") {
      res.status(400).json({
        error:
          "SUBQ_API_KEY is not configured. Add SUBQ_API_KEY in Settings > Secrets (or .env locally) to run the live single-document intervention.",
      });
      return;
    }

    const body = req.body as {
      mode?: CorpusMode;
      scale?: CorpusScale;
      seed?: number;
      reasoningEffort?: "low" | "high" | "max";
      maxTokens?: number;
    };

    const mode: CorpusMode =
      body.mode === "protocol_fault" ? "protocol_fault" : "faultline_enterprise";
    const scale: CorpusScale =
      body.scale === "large" ? "large" : body.scale === "demo" ? "demo" : "smoke";
    const seed = Number.isFinite(body.seed) ? Number(body.seed) : 19;
    const reasoningEffort =
      body.reasoningEffort === "high" || body.reasoningEffort === "max"
        ? body.reasoningEffort
        : "low";
    const maxTokens =
      typeof body.maxTokens === "number" && body.maxTokens >= 1024 && body.maxTokens <= 64000
        ? Math.floor(body.maxTokens)
        : 32000;

    const baseCorpus = generateCorpus(mode, scale, seed);
    const intervention = applySingleDocIntervention(baseCorpus);
    const result = await executeSavantSingleAttempt({
      corpus: intervention.intervenedCorpus,
      subqKey,
      reasoningEffort,
      maxTokens,
      label: `${mode}-${scale}-seed${seed}-intervened`,
    });

    res.status(result.httpStatus).json({
      interventionMeta: {
        modifiedDocId: intervention.modifiedDocId,
        targetOrderId: intervention.targetOrderId,
        originalTargetBackupTerminal: intervention.originalTargetBackupTerminal,
        expectedNewBackupTerminal: intervention.expectedNewBackupTerminal,
        originalTargetState: intervention.originalTargetState,
        expectedNewTargetState: intervention.expectedNewTargetState,
        documentsModifiedCount: intervention.documentsModifiedCount,
        totalDocumentsCount: intervention.totalDocumentsCount,
      },
      intervenedRun: result.payload,
    });
  });

  app.get("/api/export/source-zip", async (_req, res) => {
    try {
      const zip = new JSZip();
      addSourceTreeToZip(zip, __dirname);
      const buffer = await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
      res.setHeader("Content-Type", "application/zip");
      res.setHeader(
        "Content-Disposition",
        'attachment; filename="faultline-enterprise-source.zip"'
      );
      res.send(buffer);
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : "Failed to build source ZIP.",
      });
    }
  });

  app.post("/api/export/artifacts-zip", async (req, res) => {
    try {
      const body = req.body as {
        includeSource?: boolean;
        runs?: Record<
          string,
          {
            audit?: unknown;
            rawResponseText?: string;
            usage?: unknown;
            diagnosticAssessment?: string;
          }
        >;
        pairedComparison?: unknown;
        interventionMeta?: unknown;
      };

      const zip = new JSZip();
      if (body.includeSource) {
        const srcFolder = zip.folder("source");
        if (srcFolder) addSourceTreeToZip(srcFolder, __dirname);
      }

      const artifactsRoot = body.includeSource ? zip.folder("artifacts")! : zip;
      const smokeFolder = artifactsRoot.folder("smoke-84-corpus")!;
      addSmokeCorpusArtifactsToZip(smokeFolder);

      if (body.runs && typeof body.runs === "object") {
        const runsFolder = artifactsRoot.folder("runs")!;
        for (const [key, run] of Object.entries(body.runs)) {
          const safeKey = key.replace(/[^a-zA-Z0-9_-]/g, "_");
          const f = runsFolder.folder(safeKey)!;
          if (run.audit !== undefined) {
            f.file("audit.json", JSON.stringify(run.audit, null, 2));
          }
          if (typeof run.rawResponseText === "string") {
            f.file("response.txt", run.rawResponseText);
          }
          if (run.usage !== undefined) {
            f.file("usage.json", JSON.stringify(run.usage, null, 2));
          }
          if (typeof run.diagnosticAssessment === "string") {
            f.file("diagnostic.txt", run.diagnosticAssessment);
          }
        }
      }

      if (body.pairedComparison) {
        artifactsRoot.file(
          "intervention_paired_comparison.json",
          JSON.stringify(
            {
              interventionMeta: body.interventionMeta ?? null,
              pairedComparison: body.pairedComparison,
            },
            null,
            2
          )
        );
      }

      const filename = body.includeSource
        ? "faultline-enterprise-complete-bundle.zip"
        : "faultline-enterprise-artifacts.zip";
      const buffer = await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
      res.setHeader("Content-Type", "application/zip");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      res.send(buffer);
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : "Failed to build artifacts ZIP.",
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      const indexFile = path.join(distDir, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Build artifacts not found. Run npm run build.");
      }
    });
  }

  app.listen(PORT, "127.0.0.1", () => {
    console.log(`Server listening on http://127.0.0.1:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
