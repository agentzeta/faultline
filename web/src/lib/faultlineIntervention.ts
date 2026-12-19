import type { CorpusOrderTruth, GeneratedCorpus } from "./faultlineCorpus";
import type { EpistemicAuditReport } from "./epistemicVerifier";
import type { BaselineResult } from "./faultlineBaselines";

export interface SingleDocIntervention {
  intervenedCorpus: GeneratedCorpus;
  modifiedDocId: string;
  originalDocText: string;
  intervenedDocText: string;
  targetOrderId: string;
  originalTargetBackupTerminal: string | null;
  expectedNewBackupTerminal: string;
  originalTargetState: string;
  expectedNewTargetState: string;
  documentsModifiedCount: number;
  totalDocumentsCount: number;
}

export interface PairedComparisonSummary {
  targetOrderId: string;
  modifiedDocId: string;
  documentsModifiedCount: number;
  totalDocumentsCount: number;
  savantTargetUpdated: boolean | null;
  savantUnrelatedTotal: number;
  savantUnrelatedRegressions: number;
  savantRegressionOrderIds: string[];
  savantSharedDeltaUsd: number | null;
  savantDiversifiedDeltaUsd: number | null;
  strongControlTargetUpdated: boolean;
  strongControlUnrelatedRegressions: number;
  ragTargetUpdated: boolean;
  ragUnrelatedRegressions: number;
}

/**
 * Performs a single-document intervention on order[0]:
 * Changes ONLY one draft notice (DRAFT-PROP-1001-B or IRB-DRAFT-401-B) from UNSIGNED DRAFT
 * to EXECUTED / SIGNED, preserving all other documents byte-for-byte, and regenerates the answer key.
 */
export function applySingleDocIntervention(
  corpus: GeneratedCorpus
): SingleDocIntervention {
  const targetOrder = corpus.orders[0];
  if (!targetOrder) {
    throw new Error("Corpus has zero orders for intervention.");
  }

  let modifiedDocId = "";
  let originalDocText = "";
  let intervenedDocText = "";
  let expectedNewBackupTerminal = "";

  const newDocuments = corpus.documents.map((doc) => ({ ...doc }));
  const newOrders: CorpusOrderTruth[] = corpus.orders.map((o) => ({
    ...o,
    primary: { ...o.primary },
    backup: { ...o.backup },
  }));

  if (corpus.mode === "faultline_enterprise") {
    const orderNum = targetOrder.id.replace("PO-", "");
    modifiedDocId = `DRAFT-PROP-${orderNum}-B`;
    const docIdx = newDocuments.findIndex((d) => d.docId === modifiedDocId);
    if (docIdx === -1) {
      throw new Error(`Expected draft notice ${modifiedDocId} not found.`);
    }

    const origDoc = newDocuments[docIdx];
    originalDocText = origDoc.text;

    const viaMatch = originalDocText.match(
      /onto\s+(COR-[A-Za-z0-9-]+)\s+routing via\s+([^.]+)\./
    );
    if (!viaMatch) {
      throw new Error(`Could not parse corridor/terminal inside ${modifiedDocId}.`);
    }
    const draftCorridor = viaMatch[1];
    expectedNewBackupTerminal = viaMatch[2].trim();

    intervenedDocText = originalDocText
      .replace(
        "STATUS: UNSIGNED DRAFT — DO NOT EXECUTE",
        "STATUS: COUNTERSIGNED BY BOTH PARTIES — EXECUTED"
      )
      .replace(
        `Proposal to shift ${targetOrder.backup.vendorOrArm} (${targetOrder.backup.aliasUsed}) onto ${draftCorridor} routing via ${expectedNewBackupTerminal}. Pending legal signature; not in force.`,
        `Executed change order shifting ${targetOrder.backup.vendorOrArm} (${targetOrder.backup.aliasUsed}) onto active supply corridor ${draftCorridor} routing via ${expectedNewBackupTerminal}. All prior routing schedules are revoked; provisional manifest for ${draftCorridor} is active.`
      );

    newDocuments[docIdx] = {
      ...origDoc,
      docType: "Executed Change Order (Intervened)",
      title: origDoc.title.replace("Proposed Reroute", "Executed Reroute"),
      text: intervenedDocText,
    };

    const newQuote = `Executed change order shifting ${targetOrder.backup.vendorOrArm} (${targetOrder.backup.aliasUsed}) onto active supply corridor ${draftCorridor} routing via ${expectedNewBackupTerminal}.`;
    newOrders[0].backup = {
      ...newOrders[0].backup,
      signedDocId: modifiedDocId,
      signedQuote: newQuote,
      routeOrSiteCode: draftCorridor,
      dispatchOrVerifyDocId: `PORT-TRAP-${orderNum}-B`,
      dispatchQuote: `Should ${draftCorridor} receive final signature, vessel loading is tentatively slotted at ${expectedNewBackupTerminal}.`,
      terminalOrOutcome: expectedNewBackupTerminal,
    };
  } else {
    const trialNum = targetOrder.id.replace("NCT-09", "");
    modifiedDocId = `IRB-DRAFT-${trialNum}-B`;
    const docIdx = newDocuments.findIndex((d) => d.docId === modifiedDocId);
    if (docIdx === -1) {
      throw new Error(`Expected draft notice ${modifiedDocId} not found.`);
    }

    const origDoc = newDocuments[docIdx];
    originalDocText = origDoc.text;
    expectedNewBackupTerminal = "Endpoint Verified Nominal";

    intervenedDocText = `STATUS: IRB CHAIR SIGNED — EXECUTED. Executed amendment modifying ${targetOrder.id} BACKUP finding to "${expectedNewBackupTerminal}". Supersedes prior monitoring draft.`;
    newDocuments[docIdx] = {
      ...origDoc,
      docType: "Signed IRB Amendment (Intervened)",
      title: `${targetOrder.id} Executed Endpoint Amendment`,
      text: intervenedDocText,
    };

    newOrders[0].backup = {
      ...newOrders[0].backup,
      signedDocId: modifiedDocId,
      signedQuote: intervenedDocText,
      terminalOrOutcome: expectedNewBackupTerminal,
    };
  }

  const pTerm = newOrders[0].primary.terminalOrOutcome;
  const bTerm = newOrders[0].backup.terminalOrOutcome;
  newOrders[0].expectedState =
    pTerm === null || bTerm === null
      ? "abstain_incomplete"
      : pTerm === bTerm
      ? pTerm
      : "diverse_resilient";

  const archiveText = newDocuments
    .map((d) => `=== DOC ${d.docId} (${d.docType}: ${d.title}) ===\n${d.text}`)
    .join("\n\n");

  const intervenedCorpus: GeneratedCorpus = {
    ...corpus,
    documents: newDocuments,
    orders: newOrders,
    totalChars: archiveText.length,
    estimatedTokens: Math.round(archiveText.length / 4),
    archiveText,
  };

  return {
    intervenedCorpus,
    modifiedDocId,
    originalDocText,
    intervenedDocText,
    targetOrderId: targetOrder.id,
    originalTargetBackupTerminal: targetOrder.backup.terminalOrOutcome,
    expectedNewBackupTerminal,
    originalTargetState: targetOrder.expectedState,
    expectedNewTargetState: newOrders[0].expectedState,
    documentsModifiedCount: 1,
    totalDocumentsCount: corpus.documents.length,
  };
}

export function comparePairedIntervention(params: {
  intervention: SingleDocIntervention;
  baselineStrong: BaselineResult;
  intervenedStrong: BaselineResult;
  baselineRag: BaselineResult;
  intervenedRag: BaselineResult;
  baselineSavant: EpistemicAuditReport | null;
  intervenedSavant: EpistemicAuditReport | null;
}): PairedComparisonSummary {
  const {
    intervention,
    baselineStrong,
    intervenedStrong,
    baselineRag,
    intervenedRag,
    baselineSavant,
    intervenedSavant,
  } = params;

  const targetId = intervention.targetOrderId;

  const countControlRegressions = (a: BaselineResult, b: BaselineResult) => {
    let regressions = 0;
    for (const id of Object.keys(a.predictions)) {
      if (id === targetId) continue;
      const p1 = a.predictions[id];
      const p2 = b.predictions[id];
      if (
        p1?.primaryTerminal !== p2?.primaryTerminal ||
        p1?.backupTerminal !== p2?.backupTerminal
      ) {
        regressions += 1;
      }
    }
    return regressions;
  };

  const strongTargetUpdated =
    intervenedStrong.predictions[targetId]?.backupTerminal ===
    intervention.expectedNewBackupTerminal;
  const ragTargetUpdated =
    intervenedRag.predictions[targetId]?.backupTerminal ===
    intervention.expectedNewBackupTerminal;

  let savantTargetUpdated: boolean | null = null;
  let savantUnrelatedTotal = 0;
  let savantUnrelatedRegressions = 0;
  const savantRegressionOrderIds: string[] = [];
  let savantSharedDeltaUsd: number | null = null;
  let savantDiversifiedDeltaUsd: number | null = null;

  if (baselineSavant && intervenedSavant) {
    const targetRowAfter = intervenedSavant.rows.find((r) => r.orderId === targetId);
    savantTargetUpdated =
      Boolean(targetRowAfter) &&
      targetRowAfter?.resolvedTerminalBackup === intervention.expectedNewBackupTerminal &&
      targetRowAfter?.savantStatus === "verified_match";

    for (const rBefore of baselineSavant.rows) {
      if (rBefore.orderId === targetId) continue;
      savantUnrelatedTotal += 1;
      const rAfter = intervenedSavant.rows.find((x) => x.orderId === rBefore.orderId);
      const changed =
        !rAfter ||
        rBefore.resolvedTerminalPrimary !== rAfter.resolvedTerminalPrimary ||
        rBefore.resolvedTerminalBackup !== rAfter.resolvedTerminalBackup ||
        rBefore.savantStatus !== rAfter.savantStatus;
      if (changed) {
        savantUnrelatedRegressions += 1;
        savantRegressionOrderIds.push(rBefore.orderId);
      }
    }

    savantSharedDeltaUsd =
      intervenedSavant.confirmedSharedAllTerminalsUsd -
      baselineSavant.confirmedSharedAllTerminalsUsd;
    savantDiversifiedDeltaUsd =
      intervenedSavant.confirmedDiversifiedUsd -
      baselineSavant.confirmedDiversifiedUsd;
  }

  return {
    targetOrderId: targetId,
    modifiedDocId: intervention.modifiedDocId,
    documentsModifiedCount: intervention.documentsModifiedCount,
    totalDocumentsCount: intervention.totalDocumentsCount,
    savantTargetUpdated,
    savantUnrelatedTotal,
    savantUnrelatedRegressions,
    savantRegressionOrderIds,
    savantSharedDeltaUsd,
    savantDiversifiedDeltaUsd,
    strongControlTargetUpdated: strongTargetUpdated,
    strongControlUnrelatedRegressions: countControlRegressions(
      baselineStrong,
      intervenedStrong
    ),
    ragTargetUpdated,
    ragUnrelatedRegressions: countControlRegressions(baselineRag, intervenedRag),
  };
}
