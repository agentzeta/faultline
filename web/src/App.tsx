import { useState } from "react";
import { FaultlineSavantView } from "./components/FaultlineSavantView";

export default function App() {
  const [demoTriggerCount, setDemoTriggerCount] = useState<number>(0);

  const handleHeaderDemoRun = () => {
    setDemoTriggerCount((c) => c + 1);
    const el = document.getElementById("diagnostics");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-4">
          {/* Zone 1: Single text wordmark */}
          <a
            href="#controls"
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Faultline Enterprise
          </a>

          {/* Zone 2: 5 concise single-line section links */}
          <nav
            aria-label="Audit sections"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#concentration"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Portfolio
            </a>
            <a
              href="#benchmark"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Benchmarks
            </a>
            <a
              href="#intervention"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Intervention
            </a>
            <a
              href="#diagnostics"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Diagnostics
            </a>
            <a
              href="#corpus"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Corpus
            </a>
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleHeaderDemoRun}
              className="rounded-md bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
            >
              Run Demo (Seed 19)
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-8">
        <FaultlineSavantView externalTriggerCount={demoTriggerCount} />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4 text-xs text-slate-500">
          <span>Faultline Enterprise · Supply Continuity & Portfolio Verifier</span>
          <span>SubQ Savant 1.4 · Strong Deterministic Control · SHA-256 Correspondence</span>
        </div>
      </footer>
    </div>
  );
}
