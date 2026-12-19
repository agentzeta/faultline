import type { CorpusDocument, GeneratedCorpus } from "./faultlineCorpus";

export interface SavantSubmittedPath {
  signed_doc_id: string | null;
  verbatim_quote: string | null;
  dispatch_doc_id: string | null;
  dispatch_quote: string | null;
  terminal_or_outcome: string | null;
}

export interface SavantSubmittedRow {
  order_id: string;
  status: "resolved" | "abstain";
  abstention_reason?: string | null;
  primary: SavantSubmittedPath;
  backup: SavantSubmittedPath;
}

export interface VerifiedQuoteReceipt {
  docId: string | null;
  quote: string | null;
  correspondenceStatus: "matched" | "unverified" | "abstained";
  supportStatus: "not_evaluated";
  spanStart: number | null;
  spanEnd: number | null;
  provenanceSha256: string | null;
}

export interface VerifiedOrderAudit {
  orderId: string;
  label: string;
  exposureUsd: number;
  truthState: string;
  savantStatus: "verified_match" | "verified_abstain" | "demoted_unverified" | "mismatch";
  reportedStatus: "resolved" | "abstain" | "missing";
  statusConsistent: boolean;
  exactTruthMatch: boolean;
  strictPolicyMatch: boolean;
  primaryReceipt: VerifiedQuoteReceipt;
  backupReceipt: VerifiedQuoteReceipt;
  primaryDispatchReceipt: VerifiedQuoteReceipt;
  backupDispatchReceipt: VerifiedQuoteReceipt;
  resolvedTerminalPrimary: string | null;
  resolvedTerminalBackup: string | null;
  concentrationHub: string | null;
  abstentionReason: string | null;
  samplePredicatePassed: boolean | null;
}

export interface EpistemicAuditReport {
  corpusDigestSha256: string;
  totalOrders: number;
  exactTruthMatches: number;
  accuracyPct: number;
  strictPolicyMatches: number;
  strictAccuracyPct: number;
  statusInconsistentCount: number;
  verifiedQuotesCount: number;
  totalQuotedSlots: number;
  verifiedQuotesPct: number;
  demotedUnverifiedCount: number;
  duplicateRejectedCount: number;
  abstainedOrdersCount: number;
  concentratedRiskByHub: Record<string, number>;
  // Portfolio Exposure Breakdown (Requirement 4)
  totalPortfolioUsd: number;
  confirmedSharedAllTerminalsUsd: number;
  topConcentrationHub: string | null;
  topConcentrationUsd: number;
  confirmedDiversifiedUsd: number;
  unresolvedExposureUsd: number;
  pctWithoutDemonstratedDiversification: number;
  counterfactualReductionUsd: number;
  rows: VerifiedOrderAudit[];
}

export interface GroundTruthPortfolioBreakdown {
  totalPortfolioUsd: number;
  confirmedSharedAllTerminalsUsd: number;
  largestSingleTerminalHub: string | null;
  largestSingleTerminalUsd: number;
  confirmedDiversifiedUsd: number;
  unresolvedExposureUsd: number;
  pctWithoutDemonstratedDiversification: number;
  sharedByTerminal: Record<string, number>;
}

export function computeGroundTruthPortfolioBreakdown(
  corpus: GeneratedCorpus
): GroundTruthPortfolioBreakdown {
  let totalPortfolioUsd = 0;
  let confirmedSharedAllTerminalsUsd = 0;
  let confirmedDiversifiedUsd = 0;
  let unresolvedExposureUsd = 0;
  const sharedByTerminal: Record<string, number> = {};

  for (const o of corpus.orders) {
    totalPortfolioUsd += o.exposureUsd;
    const p = o.primary.terminalOrOutcome;
    const b = o.backup.terminalOrOutcome;
    if (p === null || b === null) {
      unresolvedExposureUsd += o.exposureUsd;
    } else if (p === b) {
      confirmedSharedAllTerminalsUsd += o.exposureUsd;
      sharedByTerminal[p] = (sharedByTerminal[p] || 0) + o.exposureUsd;
    } else {
      confirmedDiversifiedUsd += o.exposureUsd;
    }
  }

  let largestSingleTerminalHub: string | null = null;
  let largestSingleTerminalUsd = 0;
  for (const [hub, amt] of Object.entries(sharedByTerminal)) {
    if (amt > largestSingleTerminalUsd) {
      largestSingleTerminalUsd = amt;
      largestSingleTerminalHub = hub;
    }
  }

  const pctWithoutDemonstratedDiversification = Number(
    (
      ((confirmedSharedAllTerminalsUsd + unresolvedExposureUsd) /
        Math.max(1, totalPortfolioUsd)) *
      100
    ).toFixed(1)
  );

  return {
    totalPortfolioUsd,
    confirmedSharedAllTerminalsUsd,
    largestSingleTerminalHub,
    largestSingleTerminalUsd,
    confirmedDiversifiedUsd,
    unresolvedExposureUsd,
    pctWithoutDemonstratedDiversification,
    sharedByTerminal,
  };
}

export async function sha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Mirrors research_v2/contracts.py (`ValidityContract.correspondence_only`)
 * and research_v2/predicateengine.py unique-span verification.
 */
async function verifyDocumentQuote(
  docMap: Map<string, CorpusDocument>,
  docId: string | null,
  quote: string | null
): Promise<VerifiedQuoteReceipt> {
  if (!docId || !quote || !quote.trim()) {
    return {
      docId,
      quote,
      correspondenceStatus: "abstained",
      supportStatus: "not_evaluated",
      spanStart: null,
      spanEnd: null,
      provenanceSha256: null,
    };
  }

  const doc = docMap.get(docId);
  if (!doc) {
    return {
      docId,
      quote,
      correspondenceStatus: "unverified",
      supportStatus: "not_evaluated",
      spanStart: null,
      spanEnd: null,
      provenanceSha256: null,
    };
  }

  const normalizedQuote = quote.trim();
  const firstIdx = doc.text.indexOf(normalizedQuote);
  if (firstIdx === -1) {
    return {
      docId,
      quote: normalizedQuote,
      correspondenceStatus: "unverified",
      supportStatus: "not_evaluated",
      spanStart: null,
      spanEnd: null,
      provenanceSha256: null,
    };
  }

  const secondIdx = doc.text.indexOf(normalizedQuote, firstIdx + 1);
  if (secondIdx !== -1) {
    return {
      docId,
      quote: normalizedQuote,
      correspondenceStatus: "unverified",
      supportStatus: "not_evaluated",
      spanStart: null,
      spanEnd: null,
      provenanceSha256: null,
    };
  }

  const provenanceSha256 = await sha256Hex(doc.text);
  return {
    docId,
    quote: normalizedQuote,
    correspondenceStatus: "matched",
    supportStatus: "not_evaluated",
    spanStart: firstIdx,
    spanEnd: firstIdx + normalizedQuote.length,
    provenanceSha256,
  };
}

export async function verifySavantRows(
  corpus: GeneratedCorpus,
  submittedRows: SavantSubmittedRow[]
): Promise<EpistemicAuditReport> {
  const corpusDigestSha256 = await sha256Hex(corpus.archiveText);
  const docMap = new Map<string, CorpusDocument>(
    corpus.documents.map((d) => [d.docId, d])
  );

  const byOrderId = new Map<string, SavantSubmittedRow | null>();
  let duplicateRejectedCount = 0;

  for (const row of submittedRows) {
    if (!row || typeof row.order_id !== "string") continue;
    if (byOrderId.has(row.order_id)) {
      byOrderId.set(row.order_id, null);
      duplicateRejectedCount += 1;
    } else {
      byOrderId.set(row.order_id, row);
    }
  }

  let exactTruthMatches = 0;
  let strictPolicyMatches = 0;
  let statusInconsistentCount = 0;
  let verifiedQuotesCount = 0;
  let totalQuotedSlots = 0;
  let demotedUnverifiedCount = 0;
  let abstainedOrdersCount = 0;
  let totalPortfolioUsd = 0;
  let confirmedSharedAllTerminalsUsd = 0;
  let confirmedDiversifiedUsd = 0;
  let unresolvedExposureUsd = 0;
  const concentratedRiskByHub: Record<string, number> = {};
  const rows: VerifiedOrderAudit[] = [];

  for (const order of corpus.orders) {
    totalPortfolioUsd += order.exposureUsd;
    const sub = byOrderId.get(order.id);
    if (!sub) {
      demotedUnverifiedCount += 1;
      unresolvedExposureUsd += order.exposureUsd;
      rows.push({
        orderId: order.id,
        label: order.label,
        exposureUsd: order.exposureUsd,
        truthState: order.expectedState,
        savantStatus: "demoted_unverified",
        reportedStatus: "missing",
        statusConsistent: false,
        exactTruthMatch: false,
        strictPolicyMatch: false,
        primaryReceipt: {
          docId: null,
          quote: null,
          correspondenceStatus: "unverified",
          supportStatus: "not_evaluated",
          spanStart: null,
          spanEnd: null,
          provenanceSha256: null,
        },
        backupReceipt: {
          docId: null,
          quote: null,
          correspondenceStatus: "unverified",
          supportStatus: "not_evaluated",
          spanStart: null,
          spanEnd: null,
          provenanceSha256: null,
        },
        primaryDispatchReceipt: {
          docId: null,
          quote: null,
          correspondenceStatus: "unverified",
          supportStatus: "not_evaluated",
          spanStart: null,
          spanEnd: null,
          provenanceSha256: null,
        },
        backupDispatchReceipt: {
          docId: null,
          quote: null,
          correspondenceStatus: "unverified",
          supportStatus: "not_evaluated",
          spanStart: null,
          spanEnd: null,
          provenanceSha256: null,
        },
        resolvedTerminalPrimary: null,
        resolvedTerminalBackup: null,
        concentrationHub: null,
        abstentionReason: "missing_or_duplicate_order_row",
        samplePredicatePassed: null,
      });
      continue;
    }

    const pSigned = await verifyDocumentQuote(
      docMap,
      sub.primary?.signed_doc_id ?? null,
      sub.primary?.verbatim_quote ?? null
    );
    const bSigned = await verifyDocumentQuote(
      docMap,
      sub.backup?.signed_doc_id ?? null,
      sub.backup?.verbatim_quote ?? null
    );
    const pDisp = await verifyDocumentQuote(
      docMap,
      sub.primary?.dispatch_doc_id ?? null,
      sub.primary?.dispatch_quote ?? null
    );
    const bDisp = await verifyDocumentQuote(
      docMap,
      sub.backup?.dispatch_doc_id ?? null,
      sub.backup?.dispatch_quote ?? null
    );

    const receipts = [pSigned, bSigned, pDisp, bDisp];
    for (const r of receipts) {
      if (r.docId || r.quote) {
        totalQuotedSlots += 1;
        if (r.correspondenceStatus === "matched") verifiedQuotesCount += 1;
      }
    }

    const hasUnverifiedQuote = receipts.some(
      (r) => r.correspondenceStatus === "unverified"
    );

    const pTerm = sub.primary?.terminal_or_outcome ?? null;
    const bTerm = sub.backup?.terminal_or_outcome ?? null;
    const expectedStatus: "resolved" | "abstain" =
      pTerm === null || bTerm === null ? "abstain" : "resolved";
    const reportedStatus: "resolved" | "abstain" | "missing" =
      sub.status === "resolved" || sub.status === "abstain"
        ? sub.status
        : "missing";
    const statusConsistent = reportedStatus === expectedStatus;
    if (!statusConsistent) statusInconsistentCount += 1;

    const exactTruthMatch =
      !hasUnverifiedQuote &&
      pTerm === order.primary.terminalOrOutcome &&
      bTerm === order.backup.terminalOrOutcome;

    if (exactTruthMatch) exactTruthMatches += 1;
    const strictPolicyMatch = exactTruthMatch && statusConsistent;
    if (strictPolicyMatch) strictPolicyMatches += 1;

    let savantStatus: VerifiedOrderAudit["savantStatus"] = "mismatch";
    let concentrationHub: string | null = null;

    if (hasUnverifiedQuote) {
      savantStatus = "demoted_unverified";
      demotedUnverifiedCount += 1;
      unresolvedExposureUsd += order.exposureUsd;
    } else if (pTerm === null || bTerm === null) {
      abstainedOrdersCount += 1;
      unresolvedExposureUsd += order.exposureUsd;
      savantStatus = exactTruthMatch ? "verified_abstain" : "mismatch";
    } else {
      savantStatus = exactTruthMatch ? "verified_match" : "mismatch";
      if (pTerm === bTerm) {
        concentrationHub = pTerm;
        confirmedSharedAllTerminalsUsd += order.exposureUsd;
        concentratedRiskByHub[pTerm] =
          (concentratedRiskByHub[pTerm] || 0) + order.exposureUsd;
      } else {
        confirmedDiversifiedUsd += order.exposureUsd;
      }
    }

    const samplePredicatePassed = order.expectedSampleCheck
      ? order.expectedSampleCheck.screened ===
        order.expectedSampleCheck.randomized + order.expectedSampleCheck.excluded
      : null;

    rows.push({
      orderId: order.id,
      label: order.label,
      exposureUsd: order.exposureUsd,
      truthState: order.expectedState,
      savantStatus,
      reportedStatus,
      statusConsistent,
      exactTruthMatch,
      strictPolicyMatch,
      primaryReceipt: pSigned,
      backupReceipt: bSigned,
      primaryDispatchReceipt: pDisp,
      backupDispatchReceipt: bDisp,
      resolvedTerminalPrimary: pTerm,
      resolvedTerminalBackup: bTerm,
      concentrationHub,
      abstentionReason: hasUnverifiedQuote
        ? "demoted_quote_correspondence_failed"
        : !statusConsistent
        ? `status_inconsistent: model emitted "${reportedStatus}" while ${pTerm === null || bTerm === null ? "at least one terminal is null (must abstain)" : "both terminals resolved"}`
        : sub.abstention_reason ?? null,
      samplePredicatePassed,
    });
  }

  let topConcentrationHub: string | null = null;
  let topConcentrationUsd = 0;
  for (const [hub, amt] of Object.entries(concentratedRiskByHub)) {
    if (amt > topConcentrationUsd) {
      topConcentrationUsd = amt;
      topConcentrationHub = hub;
    }
  }

  const pctWithoutDemonstratedDiversification = Number(
    (
      ((confirmedSharedAllTerminalsUsd + unresolvedExposureUsd) /
        Math.max(1, totalPortfolioUsd)) *
      100
    ).toFixed(1)
  );

  return {
    corpusDigestSha256,
    totalOrders: corpus.orders.length,
    exactTruthMatches,
    accuracyPct: Number(
      ((exactTruthMatches / Math.max(1, corpus.orders.length)) * 100).toFixed(1)
    ),
    strictPolicyMatches,
    strictAccuracyPct: Number(
      ((strictPolicyMatches / Math.max(1, corpus.orders.length)) * 100).toFixed(1)
    ),
    statusInconsistentCount,
    verifiedQuotesCount,
    totalQuotedSlots,
    verifiedQuotesPct:
      totalQuotedSlots > 0
        ? Number(((verifiedQuotesCount / totalQuotedSlots) * 100).toFixed(1))
        : 0,
    demotedUnverifiedCount,
    duplicateRejectedCount,
    abstainedOrdersCount,
    concentratedRiskByHub,
    totalPortfolioUsd,
    confirmedSharedAllTerminalsUsd,
    topConcentrationHub,
    topConcentrationUsd,
    confirmedDiversifiedUsd,
    unresolvedExposureUsd,
    pctWithoutDemonstratedDiversification,
    counterfactualReductionUsd: topConcentrationUsd,
    rows,
  };
}
