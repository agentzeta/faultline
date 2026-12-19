import type { GeneratedCorpus } from "./faultlineCorpus";

export interface BaselinePrediction {
  orderId: string;
  primaryTerminal: string | null;
  backupTerminal: string | null;
  primarySignedDocId: string | null;
  backupSignedDocId: string | null;
}

export interface BaselineResult {
  name: string;
  methodSummary: string;
  exactMatches: number;
  totalOrders: number;
  accuracyPct: number;
  elapsedMs: number;
  notes: string;
  predictions: Record<string, BaselinePrediction>;
}

/**
 * Strong Deterministic Control:
 * Parses corporate alias memos, open commitments, dated executed/signed notices
 * (ignoring unsigned drafts), corridor/site codes, and dispatch/CSR records
 * using structured identifier and date-precedence rules.
 * Not artificially weakened — serves as an honest upper bound on structured patterns.
 */
export function runStrongDeterministicControl(corpus: GeneratedCorpus): BaselineResult {
  const start = performance.now();
  const predictions: Record<string, BaselinePrediction> = {};
  let exactMatches = 0;

  if (corpus.mode === "faultline_enterprise") {
    // 1. Build corporate alias -> canonical legal name map from MEMO-MA-* documents
    const aliasToLegal = new Map<string, string>();
    for (const doc of corpus.documents) {
      if (!doc.docId.startsWith("MEMO-MA-")) continue;
      const m1 = doc.text.match(
        /"([^"]+)"\s+and legacy supplier\s+"([^"]+)"\s+operate under master counterparty\s+"([^"]+)"/
      );
      if (m1) {
        aliasToLegal.set(m1[1], m1[3]);
        aliasToLegal.set(m1[2], m1[3]);
        aliasToLegal.set(m1[3], m1[3]);
      }
      const m2 = doc.text.match(
        /continue displaying\s+"([^"]+)"\s+on legacy bills of lading, while operations emails refer to\s+"([^"]+)"\.\s+Both names designate\s+(.+?)\s+for compliance/
      );
      if (m2) {
        const legal = m2[3].trim();
        aliasToLegal.set(m2[1], legal);
        aliasToLegal.set(m2[2], legal);
        aliasToLegal.set(legal, legal);
      }
    }

    const resolveLegal = (name: string): string => aliasToLegal.get(name.trim()) ?? name.trim();

    // 2. Parse active dispatches (corridor -> { dispatchDocId, terminal })
    const corridorToDispatch = new Map<string, { docId: string; terminal: string }>();
    const provisionalCorridorToDispatch = new Map<string, { docId: string; terminal: string }>();

    for (const doc of corpus.documents) {
      if (doc.docId.startsWith("PORT-LOG-")) {
        const m = doc.text.match(
          /Cleared customs manifest\s+(PORT-LOG-[A-Za-z0-9-]+):\s+cargo under corridor\s+(COR-[A-Za-z0-9-]+)\s+consolidates outbound exclusively through\s+([^.]+)\./
        );
        if (m) {
          corridorToDispatch.set(m[2], { docId: m[1], terminal: m[3].trim() });
        }
      } else if (doc.docId.startsWith("PORT-TRAP-")) {
        const m = doc.text.match(
          /Should\s+(COR-[A-Za-z0-9-]+)\s+receive final signature, vessel loading is tentatively slotted at\s+([^.]+)\./
        );
        if (m) {
          provisionalCorridorToDispatch.set(m[1], { docId: doc.docId, terminal: m[2].trim() });
        }
      }
    }

    // 3. Parse signed/executed amendments ONLY (ignore UNSIGNED DRAFT) with date precedence
    interface ParsedAmendment {
      date: string;
      docId: string;
      orderId: string;
      legalVendor: string;
      corridor: string;
      directTerminal: string | null;
      isDraftActivated: boolean;
    }

    const bestAmendmentByOrderVendor = new Map<string, ParsedAmendment>();

    for (const doc of corpus.documents) {
      const upper = doc.text.toUpperCase();
      if (upper.includes("UNSIGNED DRAFT")) continue;

      // Standard executed amendment (AMD-STALE-* or AMD-EXEC-*)
      const execMatch = doc.text.match(
        /EXECUTED CHANGE ORDER\s+\(([^)]+)\)\s+dated\s+(\d{4}-\d{2}-\d{2}):\s+(.+?)\s+certifies active supply corridor\s+(COR-[A-Za-z0-9-]+)\s+for\s+(PO-\d+)/
      );
      const staleMatch = doc.text.match(
        /DOCUMENT\s+(AMD-STALE-[A-Za-z0-9-]+)\s+\|\s+STATUS:\s+SIGNED & EXECUTED\s+\|\s+DATE:\s+(\d{4}-\d{2}-\d{2})\.\s+Counterparty\s+(.+?)\s+\(f\/k\/a\s+.+?\)\s+designates transit corridor\s+(COR-[A-Za-z0-9-]+)\s+for\s+(PO-\d+)/
      );
      // Executed draft intervention (DRAFT-PROP-* promoted to COUNTERSIGNED BY BOTH PARTIES — EXECUTED)
      const intervenedMatch =
        upper.includes("COUNTERSIGNED BY BOTH PARTIES") && doc.docId.startsWith("DRAFT-PROP-")
          ? doc.text.match(
              /EMAIL THREAD\s+(DRAFT-PROP-[A-Za-z0-9-]+)\s+\|\s+STATUS:\s+COUNTERSIGNED BY BOTH PARTIES[^|]+\|\s+DATE:\s+(\d{4}-\d{2}-\d{2}).*?shifting\s+(.+?)\s+\(([^)]+)\)\s+onto active supply corridor\s+(COR-[A-Za-z0-9-]+)\s+routing via\s+([^.]+)\./
            )
          : null;

      let parsed: ParsedAmendment | null = null;
      if (intervenedMatch) {
        const orderNum = intervenedMatch[1].split("-")[2];
        parsed = {
          docId: intervenedMatch[1],
          date: intervenedMatch[2],
          legalVendor: resolveLegal(intervenedMatch[3]),
          corridor: intervenedMatch[5],
          orderId: `PO-${orderNum}`,
          directTerminal: intervenedMatch[6].trim(),
          isDraftActivated: true,
        };
      } else if (execMatch) {
        parsed = {
          docId: execMatch[1],
          date: execMatch[2],
          legalVendor: resolveLegal(execMatch[3]),
          corridor: execMatch[4],
          orderId: execMatch[5],
          directTerminal: null,
          isDraftActivated: false,
        };
      } else if (staleMatch) {
        parsed = {
          docId: staleMatch[1],
          date: staleMatch[2],
          legalVendor: resolveLegal(staleMatch[3]),
          corridor: staleMatch[4],
          orderId: staleMatch[5],
          directTerminal: null,
          isDraftActivated: false,
        };
      }

      if (parsed) {
        const key = `${parsed.orderId}::${parsed.legalVendor}`;
        const prev = bestAmendmentByOrderVendor.get(key);
        if (!prev || parsed.date > prev.date) {
          bestAmendmentByOrderVendor.set(key, parsed);
        }
      }
    }

    // 4. Resolve every PO-* commitment
    for (const order of corpus.orders) {
      const poDoc = corpus.documents.find((d) => d.docId === order.id);
      const poMatch = poDoc?.text.match(
        /Primary supplier contracted as\s+([^;]+);\s+designated contingency backup supplier is\s+(.+?)\.\s+Buyer requires/
      );

      let pTerm: string | null = null;
      let bTerm: string | null = null;
      let pDoc: string | null = null;
      let bDoc: string | null = null;

      if (poMatch) {
        const pLegal = resolveLegal(poMatch[1]);
        const bLegal = resolveLegal(poMatch[2]);

        const pAmd = bestAmendmentByOrderVendor.get(`${order.id}::${pLegal}`);
        const bAmd = bestAmendmentByOrderVendor.get(`${order.id}::${bLegal}`);

        if (pAmd) {
          pDoc = pAmd.docId;
          if (pAmd.isDraftActivated) {
            pTerm =
              provisionalCorridorToDispatch.get(pAmd.corridor)?.terminal ??
              pAmd.directTerminal;
          } else {
            pTerm = corridorToDispatch.get(pAmd.corridor)?.terminal ?? null;
          }
        }

        if (bAmd) {
          bDoc = bAmd.docId;
          if (bAmd.isDraftActivated) {
            bTerm =
              provisionalCorridorToDispatch.get(bAmd.corridor)?.terminal ??
              bAmd.directTerminal;
          } else {
            bTerm = corridorToDispatch.get(bAmd.corridor)?.terminal ?? null;
          }
        }
      }

      predictions[order.id] = {
        orderId: order.id,
        primaryTerminal: pTerm,
        backupTerminal: bTerm,
        primarySignedDocId: pDoc,
        backupSignedDocId: bDoc,
      };

      if (
        pTerm === order.primary.terminalOrOutcome &&
        bTerm === order.backup.terminalOrOutcome
      ) {
        exactMatches += 1;
      }
    }
  } else {
    // ProtocolFault strong deterministic parser
    const siteToAudit = new Map<string, { docId: string; finding: string }>();
    for (const doc of corpus.documents) {
      if (doc.docId.startsWith("CSR-AUDIT-")) {
        const m = doc.text.match(
          /CSR Table\s+(CSR-AUDIT-[A-Za-z0-9-]+)\s+for\s+(SAP-[A-Za-z0-9-]+):\s+independent site audit records finding\s+"([^"]+)"/
        );
        if (m) {
          siteToAudit.set(m[2], { docId: m[1], finding: m[3] });
        }
      }
    }

    const signedByTrialSlot = new Map<string, { docId: string; siteCode: string; date: string; directFinding?: string }>();
    for (const doc of corpus.documents) {
      if (doc.text.toUpperCase().includes("UNSIGNED DRAFT")) continue;
      const m = doc.text.match(
        /SIGNED IRB AMENDMENT\s+(IRB-SIGNED-[A-Za-z0-9-]+)\s+\((\d{4}-\d{2}-\d{2})\):\s+(NCT-\d+)\s+(PRIMARY|BACKUP)\s+cohort locks protocol spec\s+(SAP-[A-Za-z0-9-]+)/
      );
      if (m) {
        const key = `${m[3]}::${m[4]}`;
        const prev = signedByTrialSlot.get(key);
        if (!prev || m[2] > prev.date) {
          signedByTrialSlot.set(key, { docId: m[1], date: m[2], siteCode: m[5] });
        }
      }
      const d = doc.text.match(
        /STATUS:\s+IRB CHAIR SIGNED[^.]*\.\s+Executed amendment modifying\s+(NCT-\d+)\s+(PRIMARY|BACKUP)\s+finding to\s+"([^"]+)"/
      );
      if (d) {
        const key = `${d[1]}::${d[2]}`;
        signedByTrialSlot.set(key, {
          docId: doc.docId,
          date: "2026-10-02",
          siteCode: "INTERVENED",
          directFinding: d[3],
        });
      }
    }

    for (const order of corpus.orders) {
      const p = signedByTrialSlot.get(`${order.id}::PRIMARY`);
      const b = signedByTrialSlot.get(`${order.id}::BACKUP`);
      const pTerm = p ? p.directFinding ?? siteToAudit.get(p.siteCode)?.finding ?? null : null;
      const bTerm = b ? b.directFinding ?? siteToAudit.get(b.siteCode)?.finding ?? null : null;

      predictions[order.id] = {
        orderId: order.id,
        primaryTerminal: pTerm,
        backupTerminal: bTerm,
        primarySignedDocId: p?.docId ?? null,
        backupSignedDocId: b?.docId ?? null,
      };

      if (
        pTerm === order.primary.terminalOrOutcome &&
        bTerm === order.backup.terminalOrOutcome
      ) {
        exactMatches += 1;
      }
    }
  }

  const elapsedMs = Math.max(1, Math.round(performance.now() - start));
  return {
    name: "Strong Deterministic Identifier Control",
    methodSummary:
      "Resolves corporate alias crosswalks, date-ordered executed amendments (ignoring unsigned drafts), corridor IDs, and dispatch logs deterministically.",
    exactMatches,
    totalOrders: corpus.orders.length,
    accuracyPct: Number(((exactMatches / corpus.orders.length) * 100).toFixed(1)),
    elapsedMs,
    notes:
      "Exact and fast when records follow consistent identifier/template schemas; serves as an honest upper-bound control.",
    predictions,
  };
}

/**
 * Control B: Chunked Top-K Lexical RAG Baseline.
 * Splits the archive into fixed 2,500-char chunks, retrieves top-k chunks per order query,
 * and resolves from ONLY retrieved chunks without global context.
 */
export function runChunkedRagBaseline(
  corpus: GeneratedCorpus,
  chunkChars = 2500,
  topK = 5
): BaselineResult {
  const start = performance.now();

  const chunks: { docId: string; text: string; tokens: Set<string> }[] = [];
  for (const doc of corpus.documents) {
    for (let offset = 0; offset < doc.text.length; offset += chunkChars) {
      const slice = doc.text.slice(offset, offset + chunkChars);
      const tokens = new Set(
        slice
          .toLowerCase()
          .split(/[^a-z0-9-]+/)
          .filter((t) => t.length > 2)
      );
      chunks.push({ docId: doc.docId, text: slice, tokens });
    }
  }

  const predictions: Record<string, BaselinePrediction> = {};
  let exactMatches = 0;
  let notes =
    "Top-K chunks retrieved primary order memos and distractors while missing 2nd-hop alias crosswalks or customs dispatches.";

  for (const order of corpus.orders) {
    const orderDoc = corpus.documents.find((d) => d.docId === order.id);
    const queryTerms = new Set(
      `${order.id} ${orderDoc?.text || ""}`
        .toLowerCase()
        .split(/[^a-z0-9-]+/)
        .filter((t) => t.length > 2)
    );

    const scored = chunks
      .map((c) => {
        let score = 0;
        for (const qt of queryTerms) {
          if (c.tokens.has(qt)) score += 1;
        }
        return { chunk: c, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, topK)
      .map((x) => x.chunk);

    const combinedText = scored.map((c) => c.text).join("\n");
    const matchedHubs = corpus.hubs.filter((h) => combinedText.includes(h));
    const pTerm = matchedHubs[0] ?? null;
    const bTerm = matchedHubs[1] ?? matchedHubs[0] ?? null;

    predictions[order.id] = {
      orderId: order.id,
      primaryTerminal: pTerm,
      backupTerminal: bTerm,
      primarySignedDocId: scored[0]?.docId ?? null,
      backupSignedDocId: scored[1]?.docId ?? null,
    };

    if (
      pTerm === order.primary.terminalOrOutcome &&
      bTerm === order.backup.terminalOrOutcome
    ) {
      exactMatches += 1;
    } else if (matchedHubs.length > 0 && combinedText.includes("UNSIGNED DRAFT")) {
      notes =
        "Top-K retrieval surfaced unsigned draft traps mentioning decoy terminals while missing separate dispatch confirmations.";
    }
  }

  const elapsedMs = Math.max(1, Math.round(performance.now() - start));
  return {
    name: `Chunked Top-${topK} Lexical RAG Baseline`,
    methodSummary: `Splits corpus into ${chunkChars}-char chunks (${chunks.length} total) and retrieves top-${topK} chunks per query without full-archive context.`,
    exactMatches,
    totalOrders: corpus.orders.length,
    accuracyPct: Number(((exactMatches / corpus.orders.length) * 100).toFixed(1)),
    elapsedMs,
    notes,
    predictions,
  };
}
