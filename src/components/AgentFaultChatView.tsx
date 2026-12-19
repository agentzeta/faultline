import { useRef, useState } from "react";
import { ArrowRight, Check, Copy, RotateCcw, Send } from "lucide-react";
import sentinelMarkImg from "../assets/images/agent_fault_sentinel_mark_1797696900687.jpg";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
}

const STARTER_PROMPTS = [
  "Draft a hardened SubQ Savant 1.4 system prompt for M&A change-of-control audits.",
  "Why did high reasoning effort hit finish_reason=length, and how should I size max_tokens?",
  "Design a single-document counterfactual test for clinical trial protocol amendments.",
  "How should we package Agent FAULT as a B2B SaaS with SubQ running under the hood?",
];

interface AgentFaultChatViewProps {
  onOpenWorkbench: () => void;
}

export function AgentFaultChatView({ onOpenWorkbench }: AgentFaultChatViewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setDraft("");
    setError(null);
    setLoading(true);

    setTimeout(() => {
      scrollRef.current?.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }, 40);

    try {
      const res = await fetch("/api/fault-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        throw new Error(
          "Live Agent FAULT chat requires a running backend server (/api/fault-chat). Static GitHub Pages hosts the pitch page and client-side Seed-19 replay; deploy to Vercel or run npm run dev for live LLM chat."
        );
      }
      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        throw new Error(data.error || `Chat request failed (${res.status}).`);
      }

      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: "assistant", text: data.reply! },
      ]);
      setTimeout(() => {
        scrollRef.current?.scrollTo({
          top: scrollRef.current.scrollHeight,
          behavior: "smooth",
        });
      }, 60);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to reach Agent FAULT advisor."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(draft);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Clipboard blocked
    }
  };

  if(import.meta.env.PROD) return <section className="mx-auto max-w-3xl py-12 space-y-6">
<h1 className="font-display text-4xl">What should a reviewer check?</h1>
<p>Recorded study guide · Run the local server with Gemini credentials for live questions.</p>
{[["Which document governs?","Trace the signed notice to the correct entity and date. Keep the superseded document visible so a reviewer can see what changed."],["Can the team act?","Check the separate confirmation. In PO-1001 the revised notice names Savannah while the provisional record still says inactive. Request a current receipt."],["Where did the model disagree with itself?","Thirteen rows said resolved with a missing endpoint. Compare the statuses in the saved responses, then apply a rule requiring both endpoints."]].map(([q,a])=><details key={q} className="border-b pb-4"><summary className="cursor-pointer text-xl">{q}</summary><p className="py-3">{a}</p></details>)}
<button className="underline" onClick={onOpenWorkbench}>Inspect the recorded study</button></section>
  return (
    <div className="mx-auto max-w-5xl py-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E0E3DD] pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-[#474989]">
            Agent FAULT Advisor · Interactive Architecture Studio
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-medium tracking-[-0.02em] text-[#191D37]">
            Configure context windows, prompts, and vertical audits.
          </h1>
          <p className="text-sm text-[#494F6D] leading-relaxed">
            Ask how to structure shuffled archives for SubQ Savant 1.4, avoid <span className="font-mono text-[#191D37]">finish_reason=length</span> truncation, enforce SHA-256 abstention gates, or scope a new SaaS vertical.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setMessages([]);
                setError(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#CFD4CC] bg-white px-3.5 py-2 text-xs font-medium text-[#191D37] hover:bg-[#EEF0EC] transition-colors whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Chat
            </button>
          )}
          <button
            type="button"
            onClick={onOpenWorkbench}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#474989] px-4 py-2 text-xs font-medium text-white hover:bg-[#37396F] transition-colors whitespace-nowrap"
          >
            Open Workbench
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Chat Surface */}
      <div className="rounded-xl border border-[#E0E3DD] bg-white overflow-hidden flex flex-col min-h-[520px]">
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-6 space-y-5 max-h-[560px]"
        >
          {messages.length === 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center py-4">
              <div className="lg:col-span-5 space-y-3">
                <div className="aspect-square max-w-[220px] overflow-hidden rounded-lg border border-[#E0E3DD] bg-[#ECEFE9]">
                  <img
                    src={sentinelMarkImg}
                    alt="Agent FAULT sculptural emblem"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <p className="text-xs leading-relaxed text-[#6F7B76]">
                  Grounded in Faultline’s recorded Seed-19 benchmarks, 200,568-token Playground capture, and fail-closed SHA-256 verification protocol.
                </p>
              </div>

              <div className="lg:col-span-7 space-y-3">
                <p className="text-xs font-medium text-[#494F6D]">
                  Start with an architectural question
                </p>
                <div className="grid grid-cols-1 gap-2.5">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      disabled={loading}
                      onClick={() => void sendMessage(prompt)}
                      className="text-left rounded-lg border border-[#E0E3DD] bg-[#F7F8FC] px-4 py-3 text-sm text-[#191D37] hover:border-[#474989] hover:bg-[#ECECFB]/60 transition-colors"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-lg px-4 py-3.5 text-sm leading-relaxed space-y-2 ${
                    m.role === "user"
                      ? "bg-[#191D37] text-[#F7F8FC]"
                      : "border border-[#E0E3DD] bg-[#F7F8FC] text-[#191D37]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-4 text-[11px] opacity-75">
                    <span className="font-medium">
                      {m.role === "user" ? "You" : "Agent FAULT"}
                    </span>
                    {m.role === "assistant" && (
                      <button
                        type="button"
                        onClick={() => void handleCopy(m.id, m.text)}
                        className="inline-flex items-center gap-1 hover:opacity-100"
                      >
                        {copiedId === m.id ? (
                          <>
                            <Check className="h-3 w-3 text-[#474989]" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            Copy
                          </>
                        )}
                      </button>
                    )}
                  </div>
                  <div className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed">
                    {m.text}
                  </div>
                </div>
              </div>
            ))
          )}

          {loading && (
            <div className="flex justify-start">
              <div className="rounded-lg border border-[#E0E3DD] bg-[#F7F8FC] px-4 py-3 text-xs text-[#494F6D]">
                Agent FAULT is reviewing context parameters…
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-[#E2C2BD] bg-[#F9ECEA] px-4 py-3 text-xs text-[#7B3228]"
            >
              {error}
            </div>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="border-t border-[#E0E3DD] bg-[#F7F8FC] p-4 flex items-end gap-3"
        >
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void sendMessage(draft);
              }
            }}
            rows={2}
            placeholder="Ask about context windows, SubQ Savant system prompts, counterfactual audits, or SaaS verticals…"
            aria-label="Message Agent FAULT"
            className="flex-1 resize-none rounded-md border border-[#CFD4CC] bg-white px-3.5 py-2.5 text-sm text-[#191D37] placeholder:text-[#747F7A] focus:border-[#474989] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !draft.trim()}
            className="inline-flex items-center gap-2 rounded-md bg-[#474989] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#37396F] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            Send
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
