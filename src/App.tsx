import { useState } from "react";
import { AgentFaultLanding } from "./components/AgentFaultLanding";
import { FaultlineSavantView } from "./components/FaultlineSavantView";
import { AgentFaultChatView } from "./components/AgentFaultChatView";

type AppRoute = "landing" | "workbench" | "chat";

export default function App() {
  const [activeRoute, setActiveRoute] = useState<AppRoute>("landing");
  const [demoTriggerCount, setDemoTriggerCount] = useState<number>(0);

  const navigateTo = (route: AppRoute, sectionId?: string) => {
    setActiveRoute(route);
    if (sectionId) {
      requestAnimationFrame(() => {
        setTimeout(() => {
          const el = document.getElementById(sectionId);
          if (el) el.scrollIntoView({ behavior: "smooth" });
        }, 40);
      });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePrimaryCta = () => {
    if (activeRoute === "workbench") {
      setDemoTriggerCount((c) => c + 1);
      const el = document.getElementById("diagnostics");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    } else {
      navigateTo("workbench");
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FC] text-[#191D37] flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-[#E0E3DD] bg-[#F7F8FC]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-4">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => navigateTo("landing")}
            className="font-display text-xl font-semibold tracking-tight text-[#191D37] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Faultline
          </button>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden xl:flex items-center gap-6 text-sm font-medium text-[#494F6D]"
          >
            <button
              type="button"
              onClick={() => navigateTo("landing", "overview")}
              className={`hover:text-[#191D37] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeRoute === "landing"
                  ? "text-[#191D37] underline underline-offset-8 decoration-[#474989] decoration-2"
                  : ""
              }`}
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => navigateTo("landing", "platform")}
              className="hover:text-[#191D37] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Platform
            </button>
            <button
              type="button"
              onClick={() => navigateTo("landing", "industries")}
              className="hover:text-[#191D37] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Industries
            </button>
            <button
              type="button"
              onClick={() => navigateTo("workbench")}
              className={`hover:text-[#191D37] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeRoute === "workbench"
                  ? "text-[#191D37] underline underline-offset-8 decoration-[#474989] decoration-2"
                  : ""
              }`}
            >
              Workbench
            </button>
            <button
              type="button"
              onClick={() => navigateTo("chat")}
              className={`hover:text-[#191D37] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeRoute === "chat"
                  ? "text-[#191D37] underline underline-offset-8 decoration-[#474989] decoration-2"
                  : ""
              }`}
            >
              Advisor
            </button>
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handlePrimaryCta}
              className="rounded-md bg-[#474989] px-4 py-2 text-xs font-medium text-white hover:bg-[#37396F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {activeRoute === "workbench" ? "Replay study" : "Open Workbench"}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-6">
        {activeRoute === "landing" && (
          <AgentFaultLanding
            onOpenWorkbench={() => navigateTo("workbench")}
            onOpenChat={() => navigateTo("chat")}
          />
        )}
        {activeRoute === "workbench" && (
          <FaultlineSavantView externalTriggerCount={demoTriggerCount} />
        )}
        {activeRoute === "chat" && (
          <AgentFaultChatView
            onOpenWorkbench={() => navigateTo("workbench")}
          />
        )}
      </main>

      <div className="py-4 text-center"><a href="showcase.html" className="underline">All films, research and source files</a></div><footer className="border-t border-[#E0E3DD] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5 text-xs text-[#6F7B76]">
          <span>Faultline Enterprise · Single-Pass Epistemic Verification Platform</span>
          <div className="flex flex-wrap items-center gap-5">
            <a
              href="marketing.html"
              className="hover:text-[#191D37] transition-colors"
            >
              Product Brochure
            </a>
            <a
              href="https://github.com/agentzeta/faultline"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#191D37] transition-colors"
            >
              GitHub Repository
            </a>
            <button
              type="button"
              onClick={() => navigateTo("chat")}
              className="hover:text-[#191D37] transition-colors cursor-pointer"
            >
              Consult Advisor
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
