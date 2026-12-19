export type CorpusMode = "faultline_enterprise" | "protocol_fault";
export type CorpusScale = "smoke" | "demo" | "large";

export interface CorpusDocument {
  docId: string;
  docType: string;
  title: string;
  text: string;
}

export interface GroundTruthPath {
  vendorOrArm: string;
  aliasUsed: string;
  signedDocId: string | null;
  signedQuote: string | null;
  routeOrSiteCode: string | null;
  dispatchOrVerifyDocId: string | null;
  dispatchQuote: string | null;
  terminalOrOutcome: string | null;
}

export interface CorpusOrderTruth {
  id: string;
  label: string;
  exposureUsd: number;
  primary: GroundTruthPath;
  backup: GroundTruthPath;
  expectedState: string;
  expectedSampleCheck?: {
    screened: number;
    randomized: number;
    excluded: number;
  };
}

export interface GeneratedCorpus {
  mode: CorpusMode;
  scale: CorpusScale;
  seed: number;
  hubs: string[];
  documents: CorpusDocument[];
  orders: CorpusOrderTruth[];
  totalChars: number;
  estimatedTokens: number;
  archiveText: string;
}

// Deterministic PRNG (Mulberry32)
function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(rng: () => number, items: T[]): T {
  return items[Math.floor(rng() * items.length)];
}

function shuffle<T>(rng: () => number, items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const ENTERPRISE_HUBS = [
  "Port of Rotterdam Berth 7",
  "Busan Deepwater Terminal 4",
  "Savannah Container Annex B",
  "Hamburg Elbe Hub 2",
  "Kaohsiung Pier 19",
];

const PROTOCOL_HUBS = [
  "Endpoint Drift: Primary Window Shifted",
  "Allocation Leakage: Unsealed Alternation",
  "Attrition Mismatch: Unreconciled Cohort",
  "Protocol Deviation: Unapproved Dosing",
  "Central Lab Calibration Hold",
];

const VENDOR_ROOTS = [
  ["Helios Microelectronics", "Project Borealis Supplier", "Helios Precision GmbH"],
  ["Vanguard Thermal Systems", "VTS Cooling Division", "Apex Cryo Holdings"],
  ["Nordic Rotorworks", "Skagen Turbines AB", "NRW Marine Propulsion"],
  ["Caspian Rare Earths", "Baku Refining Co.", "CRE Mineral Logistics"],
  ["Solstice Optronics", "LumenWafer Fab 3", "Solstice Photonics Ltd."],
  ["Kestrel Avionics", "KA Flight Controls", "Kestrel-Berger Systems"],
  ["veridian Alloys", "Project Copperleaf Foundry", "Veridian Forging Corp."],
  ["Meridian BioPolymers", "MBP Sterile Packaging", "Meridian Cleanroom Inc."],
  ["Aether Sensorics", "AS Piezo Works", "Aether MEMS Group"],
  ["Tamarack Hydraulics", "TH Fluid Power", "Tamarack Industrial LLC"],
  ["Pacific Magnetics", "PM Ferrite Holdings", "Pacific Core Materials"],
  ["Atlas Capacitor Co.", "ACC High-Voltage", "Atlas Power Modules"],
];

const PRODUCTS = [
  "SiC Inverter Modules",
  "Cryogenic Valve Assemblies",
  "6-Axis Gimbal Actuators",
  "Radiation-Hardened Transceivers",
  "Liquid Cold-Plate Manifolds",
  "Precision Harmonic Drives",
  "High-Density LFP Busbars",
  "Optical Interconnect Harnesses",
];

const CLINICAL_ARMS = [
  "Phase III Oncology Cohort A",
  "Cardio-Renal Biomarker Stratum B",
  "Neuro-Degenerative Dose Arm C",
  "Autoimmune Biologic Sub-Study D",
  "Rare Metabolic Open-Label E",
  "Pulmonary Fibrosis Extension F",
];

const SCALE_MAP: Record<CorpusScale, { count: number; noiseDocs: number }> = {
  smoke: { count: 6, noiseDocs: 8 },
  demo: { count: 32, noiseDocs: 65 },
  large: { count: 84, noiseDocs: 180 },
};

export function generateCorpus(
  mode: CorpusMode,
  scale: CorpusScale,
  seed: number
): GeneratedCorpus {
  const rng = createRng(seed);
  const { count, noiseDocs } = SCALE_MAP[scale];
  const hubs = mode === "faultline_enterprise" ? ENTERPRISE_HUBS : PROTOCOL_HUBS;
  const docs: CorpusDocument[] = [];
  const orders: CorpusOrderTruth[] = [];

  const anchorHub = hubs[0]; // Concentrated systemic single-point failure

  if (mode === "faultline_enterprise") {
    for (let i = 0; i < count; i++) {
      const orderNum = 1001 + i;
      const orderId = `PO-${orderNum}`;
      const product = PRODUCTS[i % PRODUCTS.length];
      const exposureUsd = (12 + Math.floor(rng() * 140)) * 10000;

      // Pick two distinct vendor families
      const v1Idx = (i * 2) % VENDOR_ROOTS.length;
      const v2Idx = (i * 2 + 1 + Math.floor(rng() * 3)) % VENDOR_ROOTS.length;
      const v1Names = VENDOR_ROOTS[v1Idx];
      const v2Names = VENDOR_ROOTS[v2Idx];

      const v1Legal = v1Names[0];
      const v1Alias = v1Names[1];
      const v1Old = v1Names[2];

      const v2Legal = v2Names[0];
      const v2Alias = v2Names[1];
      const v2Old = v2Names[2];

      // Determine trap pattern for this order
      let hub1 = anchorHub;
      let hub2 = anchorHub;
      let pMissingDispatch = false;
      let bMissingDispatch = false;

      if (i % 5 === 1) {
        // Diverse resilient pair
        hub1 = hubs[1 + (i % (hubs.length - 1))];
        hub2 = hubs[1 + ((i + 2) % (hubs.length - 1))];
        if (hub1 === hub2) hub2 = hubs[(hubs.indexOf(hub1) + 1) % hubs.length];
      } else if (i % 5 === 2) {
        // Missing dispatch abstention trap on backup
        hub1 = anchorHub;
        bMissingDispatch = true;
      } else if (i % 5 === 3) {
        // Secondary concentrated hub
        hub1 = hubs[1];
        hub2 = hubs[1];
      } else if (i % 5 === 4) {
        // Missing primary dispatch
        pMissingDispatch = true;
        hub2 = hubs[2];
      }

      // Create M&A / Alias resolution memo for v1 and v2
      const aliasDoc1Id = `MEMO-MA-${orderNum}A`;
      docs.push({
        docId: aliasDoc1Id,
        docType: "Corporate Registry & M&A Memo",
        title: `Entity Crosswalk: ${v1Legal}`,
        text: `CONFIDENTIAL DILIGENCE NOTE (${aliasDoc1Id}): Per Q3 legal integration schedule, "${v1Alias}" and legacy supplier "${v1Old}" operate under master counterparty "${v1Legal}". All active purchase commitments referencing "${v1Alias}" bind legally to ${v1Legal} unless superseded by an executed bilateral addendum.`,
      });

      const aliasDoc2Id = `MEMO-MA-${orderNum}B`;
      docs.push({
        docId: aliasDoc2Id,
        docType: "Corporate Registry & M&A Memo",
        title: `Entity Crosswalk: ${v2Legal}`,
        text: `COUNTERPARTY UPDATE (${aliasDoc2Id}): Procurement systems continue displaying "${v2Old}" on legacy bills of lading, while operations emails refer to "${v2Alias}". Both names designate ${v2Legal} for compliance and routing continuity.`,
      });

      // Helper to create supplier notice chain (stale signed + current signed + later unsigned draft trap + dispatch)
      const buildSupplierChain = (
        slot: "PRIMARY" | "BACKUP",
        legalName: string,
        aliasName: string,
        oldName: string,
        targetHub: string,
        missingDispatch: boolean
      ): GroundTruthPath => {
        const corridorCode = `COR-${orderNum}-${slot === "PRIMARY" ? "P" : "B"}-${Math.floor(100 + rng() * 899)}`;
        const staleCorridor = `COR-OLD-${orderNum}-${slot[0]}`;
        const draftCorridor = `COR-DRAFT-${orderNum}-${slot[0]}`;
        const fakeHub = hubs[(hubs.indexOf(targetHub) + 2) % hubs.length];

        // 1. Stale signed notice (older date)
        const staleDocId = `AMD-STALE-${orderNum}-${slot[0]}`;
        docs.push({
          docId: staleDocId,
          docType: "Executed Amendment (Superseded)",
          title: `2025-04-12 Executed Addendum — ${legalName}`,
          text: `DOCUMENT ${staleDocId} | STATUS: SIGNED & EXECUTED | DATE: 2025-04-12. Counterparty ${legalName} (f/k/a ${oldName}) designates transit corridor ${staleCorridor} for ${orderId} deliveries. Superseded by any subsequent executed notice.`,
        });

        // 2. Current valid signed notice (references aliasName instead of legalName!)
        const signedDocId = `AMD-EXEC-${orderNum}-${slot[0]}`;
        const signedQuote = `EXECUTED CHANGE ORDER (${signedDocId}) dated 2026-08-19: ${aliasName} certifies active supply corridor ${corridorCode} for ${orderId} (${product}).`;
        docs.push({
          docId: signedDocId,
          docType: "Executed Change Order",
          title: `2026-08-19 Signed Notice — ${aliasName}`,
          text: `STATUS: COUNTERSIGNED BY BOTH PARTIES. ${signedQuote} All prior routing schedules are revoked. Operations must verify port dispatch confirmation against corridor ${corridorCode}.`,
        });

        // 3. Trap: Later-dated UNSIGNED DRAFT (must be ignored!)
        const draftDocId = `DRAFT-PROP-${orderNum}-${slot[0]}`;
        docs.push({
          docId: draftDocId,
          docType: "Unsigned Email Draft",
          title: `2026-11-04 Proposed Reroute — ${legalName}`,
          text: `EMAIL THREAD ${draftDocId} | STATUS: UNSIGNED DRAFT — DO NOT EXECUTE | DATE: 2026-11-04. From: Ops Desk. Proposal to shift ${legalName} (${aliasName}) onto ${draftCorridor} routing via ${fakeHub}. Pending legal signature; not in force.`,
        });

        // Dispatch for the draft corridor (red herring)
        docs.push({
          docId: `PORT-TRAP-${orderNum}-${slot[0]}`,
          docType: "Provisional Port Slot",
          title: `Provisional Hold ${draftCorridor}`,
          text: `PROVISIONAL MANIFEST: Should ${draftCorridor} receive final signature, vessel loading is tentatively slotted at ${fakeHub}. Not active.`,
        });

        // 4. Actual dispatch for the signed corridor (unless missingDispatch trap)
        let dispatchDocId: string | null = null;
        let dispatchQuote: string | null = null;
        if (!missingDispatch) {
          dispatchDocId = `PORT-LOG-${orderNum}-${slot[0]}`;
          dispatchQuote = `Cleared customs manifest ${dispatchDocId}: cargo under corridor ${corridorCode} consolidates outbound exclusively through ${targetHub}.`;
          docs.push({
            docId: dispatchDocId,
            docType: "Customs & Terminal Dispatch",
            title: `Terminal Confirmation ${corridorCode}`,
            text: `VERIFIED TERMINAL RECEIPT. ${dispatchQuote} Carrier telemetry nominal; no secondary port offload authorized.`,
          });
        }

        return {
          vendorOrArm: legalName,
          aliasUsed: aliasName,
          signedDocId,
          signedQuote,
          routeOrSiteCode: corridorCode,
          dispatchOrVerifyDocId: dispatchDocId,
          dispatchQuote,
          terminalOrOutcome: missingDispatch ? null : targetHub,
        };
      };

      const primary = buildSupplierChain("PRIMARY", v1Legal, v1Alias, v1Old, hub1, pMissingDispatch);
      const backup = buildSupplierChain("BACKUP", v2Legal, v2Alias, v2Old, hub2, bMissingDispatch);

      // Order SOW document (uses old/legal mixes in prose)
      docs.push({
        docId: orderId,
        docType: "Master Purchase Order SOW",
        title: `Open Commitment ${orderId} — ${product}`,
        text: `OPEN COMMITMENT ${orderId} | GROSS EXPOSURE: USD ${exposureUsd.toLocaleString("en-US")} | PRODUCT: ${product}. Primary supplier contracted as ${v1Legal}; designated contingency backup supplier is ${v2Old}. Buyer requires independent terminal routing across primary and backup suppliers.`,
      });

      const expectedState =
        primary.terminalOrOutcome === null || backup.terminalOrOutcome === null
          ? "abstain_incomplete"
          : primary.terminalOrOutcome === backup.terminalOrOutcome
          ? primary.terminalOrOutcome
          : "diverse_resilient";

      orders.push({
        id: orderId,
        label: `${product} (${v1Legal} / ${v2Legal})`,
        exposureUsd,
        primary,
        backup,
        expectedState,
      });
    }
  } else {
    // Mode B: ProtocolFault — Clinical Trial & FDA Regulatory Contradiction Corpus
    for (let i = 0; i < count; i++) {
      const trialNum = 401 + i;
      const trialId = `NCT-09${trialNum}`;
      const armName = CLINICAL_ARMS[i % CLINICAL_ARMS.length];
      const exposureUsd = (25 + Math.floor(rng() * 180)) * 100000; // R&D / Phase III at-risk budget

      const screened = 220 + Math.floor(rng() * 180);
      const excluded = 20 + Math.floor(rng() * 45);
      const randomized = screened - excluded;

      const isDrift = i % 3 === 0;
      const isIncomplete = i % 5 === 2;
      const targetIssue = isDrift ? hubs[0] : hubs[1 + (i % (hubs.length - 1))];

      const buildProtocolPath = (
        slot: "PRIMARY" | "BACKUP",
        isPrimary: boolean
      ): GroundTruthPath => {
        const siteCode = `SAP-${trialNum}-${slot[0]}`;
        const signedDocId = `IRB-SIGNED-${trialNum}-${slot[0]}`;
        const signedQuote = `SIGNED IRB AMENDMENT ${signedDocId} (2026-06-15): ${trialId} ${slot} cohort locks protocol spec ${siteCode} with screened=${screened}, excluded=${excluded}, randomized=${randomized}.`;
        docs.push({
          docId: signedDocId,
          docType: "Signed IRB Amendment",
          title: `${trialId} Executed Protocol Lock`,
          text: `STATUS: IRB CHAIR SIGNED. ${signedQuote} Allocation protocol specified as computer_random.`,
        });

        // Trap: unsigned draft amendment
        docs.push({
          docId: `IRB-DRAFT-${trialNum}-${slot[0]}`,
          docType: "Unsigned SAP Proposal",
          title: `${trialId} Draft SAP Proposal (2026-10-02)`,
          text: `STATUS: UNSIGNED DRAFT. Proposed modifying ${trialId} ${slot} primary endpoint window from 12 months to 6 months. Not approved by DSMB.`,
        });

        let verifyDocId: string | null = null;
        let verifyQuote: string | null = null;
        const findingLabel = isPrimary
          ? targetIssue
          : isDrift
          ? targetIssue
          : "Endpoint Verified Nominal";

        if (!(isIncomplete && !isPrimary)) {
          verifyDocId = `CSR-AUDIT-${trialNum}-${slot[0]}`;
          verifyQuote = `CSR Table ${verifyDocId} for ${siteCode}: independent site audit records finding "${findingLabel}" under cohort ${trialId}.`;
          docs.push({
            docId: verifyDocId,
            docType: "CSR Monitoring Table",
            title: `Site Monitoring Log ${siteCode}`,
            text: `VERIFIED MONITOR LOG. ${verifyQuote} Source reconciliation attached.`,
          });
        }

        return {
          vendorOrArm: `${armName} (${slot})`,
          aliasUsed: siteCode,
          signedDocId,
          signedQuote,
          routeOrSiteCode: siteCode,
          dispatchOrVerifyDocId: verifyDocId,
          dispatchQuote: verifyQuote,
          terminalOrOutcome: isIncomplete && !isPrimary ? null : findingLabel,
        };
      };

      const primary = buildProtocolPath("PRIMARY", true);
      const backup = buildProtocolPath("BACKUP", false);

      docs.push({
        docId: trialId,
        docType: "Clinical Study Master Dossier",
        title: `Trial ${trialId} — ${armName}`,
        text: `TRIAL DOSSIER ${trialId} | R&D BUDGET AT RISK: USD ${exposureUsd.toLocaleString("en-US")} | ARM: ${armName}. Primary statistical checkpoint uses PRIMARY cohort spec; confirmatory replication uses BACKUP cohort spec.`,
      });

      const expectedState =
        primary.terminalOrOutcome === null || backup.terminalOrOutcome === null
          ? "abstain_incomplete"
          : primary.terminalOrOutcome === backup.terminalOrOutcome
          ? primary.terminalOrOutcome
          : "diverse_resilient";

      orders.push({
        id: trialId,
        label: `${armName} (${trialId})`,
        exposureUsd,
        primary,
        backup,
        expectedState,
        expectedSampleCheck: { screened, randomized, excluded },
      });
    }
  }

  // Add realistic enterprise noise / distractor documents to expand token volume and defeat naive retrieval
  const noiseTopics = [
    "Quarterly EHS Audit & Warehouse Lighting Retrofit Schedule",
    "Global Freight Insurance Policy Renewal — General Exclusions Rider",
    "ERP Migration Cutover Minutes — Legacy Vendor Code Depreciation",
    "Board Risk Committee Summary — Macroeconomic Tariff Scenarios",
    "IT Security & SOC2 Type II Subprocessor Change Notice",
    "Regional Customs Brokerage Fee Schedule & Demurrage Guidelines",
  ];

  for (let n = 0; n < noiseDocs; n++) {
    const topic = noiseTopics[n % noiseTopics.length];
    const refHub = pick(rng, hubs);
    const fakeV = pick(rng, VENDOR_ROOTS)[0];
    const padding = Array.from({ length: scale === "large" ? 10 : 5 }, (_, k) =>
      `Section ${k + 1}.${n}: Operational guidance referencing ${fakeV} and historical benchmark throughput near ${refHub}. Note that general policy memos do not establish or revoke active corridor assignments or signed protocol amendments.`
    ).join(" ");

    docs.push({
      docId: `MEMO-OPS-${String(n + 1).padStart(4, "0")}`,
      docType: "Background Policy Memo",
      title: topic,
      text: `${topic}. ${padding}`,
    });
  }

  const shuffledDocs = shuffle(rng, docs);
  const archiveText = shuffledDocs
    .map((d) => `=== DOC ${d.docId} (${d.docType}: ${d.title}) ===\n${d.text}`)
    .join("\n\n");

  return {
    mode,
    scale,
    seed,
    hubs,
    documents: shuffledDocs,
    orders,
    totalChars: archiveText.length,
    estimatedTokens: Math.round(archiveText.length / 4),
    archiveText,
  };
}
