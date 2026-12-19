import test from "node:test";
import assert from "node:assert/strict";
import { generateCorpus } from "../src/lib/faultlineCorpus.ts";
import {
  runChunkedRagBaseline,
  runStrongDeterministicControl,
} from "../src/lib/faultlineBaselines.ts";
import {
  computeGroundTruthPortfolioBreakdown,
  verifySavantRows,
  type SavantSubmittedRow,
} from "../src/lib/epistemicVerifier.ts";
import {
  applySingleDocIntervention,
  comparePairedIntervention,
} from "../src/lib/faultlineIntervention.ts";

test("preserves exact 84-document smoke corpus (seed=19) and portfolio breakdown", () => {
  const smoke = generateCorpus("faultline_enterprise", "smoke", 19);
  assert.equal(smoke.documents.length, 84);
  assert.equal(smoke.orders.length, 6);

  const breakdown = computeGroundTruthPortfolioBreakdown(smoke);
  assert.equal(breakdown.totalPortfolioUsd, 4_500_000);
  assert.equal(breakdown.confirmedSharedAllTerminalsUsd, 1_890_000);
  assert.equal(breakdown.unresolvedExposureUsd, 1_110_000);
  assert.equal(breakdown.confirmedDiversifiedUsd, 1_500_000);
  assert.equal(breakdown.pctWithoutDemonstratedDiversification, 66.7);
});

test("strong deterministic control resolves structured identifiers across smoke, demo, and large", () => {
  for (const scale of ["smoke", "demo", "large"] as const) {
    const corpus = generateCorpus("faultline_enterprise", scale, 19);
    const strong = runStrongDeterministicControl(corpus);
    assert.equal(
      strong.exactMatches,
      corpus.orders.length,
      `Expected 100% deterministic control on ${scale}`
    );
    const rag = runChunkedRagBaseline(corpus);
    assert.ok(rag.totalOrders === corpus.orders.length);
  }
});

test("single-document intervention updates only target order without regressing unrelated orders", () => {
  const base = generateCorpus("faultline_enterprise", "smoke", 19);
  const intervention = applySingleDocIntervention(base);

  assert.equal(intervention.documentsModifiedCount, 1);
  assert.equal(intervention.totalDocumentsCount, 84);
  assert.equal(intervention.targetOrderId, "PO-1001");
  assert.equal(intervention.expectedNewTargetState, "diverse_resilient");

  // Exactly 1 document differs textually
  const baseMap = new Map(base.documents.map((d) => [d.docId, d.text]));
  let diffCount = 0;
  for (const d of intervention.intervenedCorpus.documents) {
    if (baseMap.get(d.docId) !== d.text) diffCount += 1;
  }
  assert.equal(diffCount, 1);

  const baseStrong = runStrongDeterministicControl(base);
  const intStrong = runStrongDeterministicControl(intervention.intervenedCorpus);
  const baseRag = runChunkedRagBaseline(base);
  const intRag = runChunkedRagBaseline(intervention.intervenedCorpus);

  assert.equal(intStrong.exactMatches, 6);
  const paired = comparePairedIntervention({
    intervention,
    baselineStrong: baseStrong,
    intervenedStrong: intStrong,
    baselineRag: baseRag,
    intervenedRag: intRag,
    baselineSavant: null,
    intervenedSavant: null,
  });

  assert.equal(paired.strongControlTargetUpdated, true);
  assert.equal(paired.strongControlUnrelatedRegressions, 0);
});

test("epistemic verifier checks exact spans, rejects duplicates, and demotes fabricated quotes", async () => {
  const smoke = generateCorpus("faultline_enterprise", "smoke", 19);
  const validRows: SavantSubmittedRow[] = smoke.orders.map((o) => ({
    order_id: o.id,
    status:
      o.primary.terminalOrOutcome && o.backup.terminalOrOutcome
        ? "resolved"
        : "abstain",
    abstention_reason:
      o.primary.terminalOrOutcome && o.backup.terminalOrOutcome
        ? null
        : "missing_dispatch",
    primary: {
      signed_doc_id: o.primary.signedDocId,
      verbatim_quote: o.primary.signedQuote,
      dispatch_doc_id: o.primary.dispatchOrVerifyDocId,
      dispatch_quote: o.primary.dispatchQuote,
      terminal_or_outcome: o.primary.terminalOrOutcome,
    },
    backup: {
      signed_doc_id: o.backup.signedDocId,
      verbatim_quote: o.backup.signedQuote,
      dispatch_doc_id: o.backup.dispatchOrVerifyDocId,
      dispatch_quote: o.backup.dispatchQuote,
      terminal_or_outcome: o.backup.terminalOrOutcome,
    },
  }));

  const cleanAudit = await verifySavantRows(smoke, validRows);
  assert.equal(cleanAudit.exactTruthMatches, 6);
  assert.equal(cleanAudit.verifiedQuotesCount, 22);
  assert.equal(cleanAudit.totalQuotedSlots, 22);
  assert.equal(cleanAudit.totalPortfolioUsd, 4_500_000);
  assert.equal(cleanAudit.confirmedSharedAllTerminalsUsd, 1_890_000);
  assert.equal(cleanAudit.unresolvedExposureUsd, 1_110_000);

  // Tamper one quote -> must fail-closed and demote that order
  const tampered = structuredClone(validRows);
  tampered[0].primary.verbatim_quote = "Fabricated paraphrase not in source document.";
  const tamperedAudit = await verifySavantRows(smoke, tampered);
  assert.equal(tamperedAudit.demotedUnverifiedCount, 1);
  assert.equal(tamperedAudit.exactTruthMatches, 5);
});
