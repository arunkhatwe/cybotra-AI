"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bot,
  ChevronLeft,
  ChevronRight,
  Copy,
  Compass,
  ExternalLink,
  History,
  Home,
  Menu,
  MoreHorizontal,
  Search,
  Settings,
  Share2,
  Volume2,
} from "lucide-react";

import { PromptComposer } from "@/components/home/prompt-composer";
import { Button } from "@/components/ui/button";

type ModeOption =
  | "General Analysis"
  | "CVE Explainer"
  | "Phishing Review"
  | "ATT&CK Mapping"
  | "Incident Summary"
  | "IOC Triage";

type DepthOption = "Quick" | "Standard" | "Deep";

type PreviewData = {
  title: string;
  summary: string;
  bullets: string[];
  source: string;
};

type ConversationMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  status?: "loading" | "error" | "done";
};

type HistorySession = {
  id: string;
  title: string;
  messages: ConversationMessage[];
  mode: ModeOption;
  depth: DepthOption;
  updatedAt: number;
};

type NavigationItem = {
  label: string;
  icon: typeof Home;
  onClick?: () => void;
  href?: string;
  external?: boolean;
};

function buildPreview({
  prompt,
  mode,
  depth,
  files,
}: {
  prompt: string;
  mode: ModeOption;
  depth: DepthOption;
  files: File[];
}): PreviewData | null {
  const cleanedPrompt = prompt.trim();
  if (!cleanedPrompt) return null;

  const normalized = cleanedPrompt.toLowerCase();
  const fileContext =
    files.length > 0
      ? ` ${files.length} uploaded file${files.length > 1 ? "s are" : " is"} included for context.`
      : "";
  const depthHint =
    depth === "Quick"
      ? "The response should prioritize fast triage and the next action."
      : depth === "Deep"
        ? "The response should include more context, reasoning, and follow-up investigation paths."
        : "The response should balance speed with clear reasoning and practical recommendations.";

  if (mode === "Phishing Review" || normalized.includes("phish")) {
    return {
      title: "Phishing Review Preview",
      summary:
        "Cybotra should inspect sender trust signals, credential theft indicators, urgency patterns, and safe containment steps before anyone interacts with the message." +
        fileContext,
      bullets: [
        "Flag sender and reply-to mismatches, suspicious domains, and risky attachment types.",
        "Extract the social engineering cues that suggest credential theft or payment fraud.",
        "Return safe next steps for triage, detonation, user comms, and blocking actions.",
      ],
      source: depthHint,
    };
  }

  if (mode === "CVE Explainer" || normalized.includes("cve")) {
    return {
      title: "CVE Explainer Preview",
      summary:
        "Cybotra should translate the vulnerability into affected systems, likely exploit conditions, operational impact, and the shortest path to mitigation." +
        fileContext,
      bullets: [
        "Explain what the vulnerability enables in plain English for defenders and engineers.",
        "Highlight affected products, version ranges, exploitability signals, and exposure checks.",
        "Recommend patching, compensating controls, and verification steps in priority order.",
      ],
      source: depthHint,
    };
  }

  if (mode === "ATT&CK Mapping" || normalized.includes("mitre")) {
    return {
      title: "ATT&CK Mapping Preview",
      summary:
        "Cybotra should turn observed behavior into defensible ATT&CK mappings with confidence notes, detection ideas, and containment guidance." +
        fileContext,
      bullets: [
        "Extract verbs, artifacts, and execution clues from the incident description.",
        "Map likely tactics and techniques with concise justification for each one.",
        "Tie the mapped behavior to concrete monitoring and response actions.",
      ],
      source: depthHint,
    };
  }

  if (mode === "IOC Triage" || normalized.includes("ioc")) {
    return {
      title: "IOC Triage Preview",
      summary:
        "Cybotra should normalize the indicators, group them by type, and turn them into a practical analyst checklist with prioritization guidance." +
        fileContext,
      bullets: [
        "Separate IPs, domains, hashes, URLs, and email indicators into a clean triage structure.",
        "Flag indicators that need immediate enrichment or blocking decisions.",
        "Produce fast hunting and validation steps for SOC and IR teams.",
      ],
      source: depthHint,
    };
  }

  return {
    title: `${mode} Preview`,
    summary:
      "Cybotra should summarize the security problem, identify likely risk, ground the answer in trusted references, and suggest the next defensive move." +
      fileContext,
    bullets: [
      "Reduce noisy security text into an operator-ready summary.",
      "Highlight the most important assets, vulnerabilities, indicators, or attacker behavior.",
      "Recommend next steps aligned to the selected analysis mode and depth.",
    ],
    source: depthHint,
  };
}

function SidebarNavItem({
  icon: Icon,
  label,
  onClick,
  href,
  external,
  collapsed,
}: {
  icon: typeof Home;
  label: string;
  onClick?: () => void;
  href?: string;
  external?: boolean;
  collapsed?: boolean;
}) {
  const className = collapsed
    ? "flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.03] text-slate-300 transition hover:bg-white/[0.08] hover:text-white"
    : "flex h-11 w-full items-center gap-3 rounded-2xl px-3 text-left text-sm text-slate-300 transition hover:bg-white/[0.05] hover:text-white";
  const iconClassName = collapsed ? "h-5 w-5 shrink-0" : "h-[18px] w-[18px] shrink-0";

  if (href) {
    return (
      <a
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noreferrer" : undefined}
        className={className}
        aria-label={label}
        title={collapsed ? label : undefined}
      >
        <Icon className={iconClassName} />
        {!collapsed && <span>{label}</span>}
      </a>
    );
  }

  return (
    <button
      type="button"
      className={className}
      onClick={onClick}
      aria-label={label}
      title={collapsed ? label : undefined}
    >
      <Icon className={iconClassName} />
      {!collapsed && <span>{label}</span>}
    </button>
  );
}

function getGreeting() {
  const hour = new Date().getHours();

  if (hour < 12) return "Good Morning";
  if (hour < 18) return "Good Afternoon";
  return "Good Evening";
}

function buildConversationTitle(prompt: string) {
  const cleaned = prompt.replace(/\s+/g, " ").trim();
  if (!cleaned) return "New Conversation";

  const words = cleaned.split(" ");
  const title = words.slice(0, 6).join(" ");
  return title.length < cleaned.length ? `${title}...` : title;
}

export default function HomePage() {
  const promptLimit = 10;
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [prompt, setPrompt] = useState("");
  const [submittedPrompt, setSubmittedPrompt] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [activeConversationTitle, setActiveConversationTitle] =
    useState("AI Assistant");
  const [historySessions, setHistorySessions] = useState<HistorySession[]>([]);
  const [mode, setMode] = useState<ModeOption>("General Analysis");
  const [depth, setDepth] = useState<DepthOption>("Standard");
  const conversationScrollRef = useRef<HTMLDivElement | null>(null);

  const preview = buildPreview({
    prompt: submittedPrompt,
    mode,
    depth,
    files,
  });
  const hasConversation = messages.length > 0;
  const promptCount = messages.filter((message) => message.role === "user").length;
  const remainingPrompts = Math.max(promptLimit - promptCount, 0);
  const isGuestLimitReached = promptCount >= promptLimit;

  const greeting = useMemo(() => getGreeting(), []);

  const startNewSession = () => {
    setCurrentSessionId(null);
    setPrompt("");
    setSubmittedPrompt("");
    setFiles([]);
    setMessages([]);
    setMode("General Analysis");
    setDepth("Standard");
    setActiveConversationTitle("AI Assistant");
    setMobileSidebarOpen(false);
  };

  const openSession = (session: HistorySession) => {
    setCurrentSessionId(session.id);
    setActiveConversationTitle(session.title);
    setMessages(session.messages);
    setMode(session.mode);
    setDepth(session.depth);
    setPrompt("");
    setSubmittedPrompt("");
    setFiles([]);
    setMobileSidebarOpen(false);
  };

  const navigationItems: NavigationItem[] = [
    { label: "Home", icon: Home, onClick: startNewSession },
    {
      label: "ReDefen",
      icon: ExternalLink,
      href: "https://redefen.com",
      external: true,
    },
    { label: "Labs", icon: Compass },
    { label: "History", icon: History },
    { label: "Agents", icon: Bot },
    { label: "Settings", icon: Settings },
  ];

  useEffect(() => {
    const viewport = conversationScrollRef.current;
    if (!viewport) return;

    viewport.scrollTo({
      top: viewport.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  useEffect(() => {
    if (!currentSessionId || messages.length === 0) return;

    const nextSession: HistorySession = {
      id: currentSessionId,
      title: activeConversationTitle,
      messages,
      mode,
      depth,
      updatedAt: Date.now(),
    };

    setHistorySessions((current) => {
      const remaining = current.filter((session) => session.id !== currentSessionId);
      return [nextSession, ...remaining];
    });
  }, [activeConversationTitle, currentSessionId, depth, messages, mode]);

  const handleCopyResponse = async (content: string) => {
    if (!content || typeof navigator === "undefined" || !navigator.clipboard) return;

    try {
      await navigator.clipboard.writeText(content);
    } catch {
      // Ignore clipboard failures and avoid breaking the conversation flow.
    }
  };

  const handleShareResponse = async (content: string) => {
    if (!content || typeof navigator === "undefined") return;

    try {
      if (navigator.share) {
        await navigator.share({
          title: "Cybotra Response",
          text: content,
        });
        return;
      }

      if (navigator.clipboard) {
        await navigator.clipboard.writeText(content);
      }
    } catch {
      // Ignore share cancellation and clipboard fallback failures.
    }
  };

  const handleReadAloud = (content: string) => {
    if (!content || typeof window === "undefined" || !window.speechSynthesis) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(content);
    utterance.rate = 1;
    utterance.pitch = 1;
    window.speechSynthesis.speak(utterance);
  };

  const handleSubmit = async () => {
    if (!prompt.trim() || isAnalyzing) return;
    if (isGuestLimitReached) {
      setMessages((current) => {
        const lastMessage = current[current.length - 1];
        if (
          lastMessage?.role === "assistant" &&
          lastMessage.content === "Guest free limit reached. Continue with Google to keep chatting."
        ) {
          return current;
        }

        return [
          ...current,
          {
            id: `${Date.now()}-assistant-limit`,
            role: "assistant",
            content: "Guest free limit reached. Continue with Google to keep chatting.",
            status: "error",
          },
        ];
      });
      return;
    }

    const nextPrompt = prompt.trim();
    const requestId = `${Date.now()}`;
    const assistantId = `${requestId}-assistant`;
    const nextSessionId = currentSessionId ?? `session-${requestId}`;
    const nextTitle =
      messages.length === 0
        ? buildConversationTitle(nextPrompt)
        : activeConversationTitle;

    setIsAnalyzing(true);
    setSubmittedPrompt(nextPrompt);
    setPrompt("");
    if (messages.length === 0) {
      setCurrentSessionId(nextSessionId);
      setActiveConversationTitle(nextTitle);
    }
    setMessages((current) => [
      ...current,
      {
        id: requestId,
        role: "user",
        content: nextPrompt,
        status: "done",
      },
      {
        id: assistantId,
        role: "assistant",
        content: "",
        status: "loading",
      },
    ]);

    try {
      const res = await fetch("http://localhost:8080/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: nextPrompt,
        }),
      });

      const data = (await res.json()) as { response?: string; error?: string };

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      setMessages((current) =>
        current.map((message) =>
          message.id === assistantId
            ? {
                ...message,
                content: data.response || "No response received.",
                status: "done",
              }
            : message
        )
      );
    } catch (err) {
      setMessages((current) =>
        current.map((message) =>
          message.id === assistantId
            ? {
                ...message,
                content:
                  err instanceof Error ? err.message : "Failed to analyze",
                status: "error",
              }
            : message
        )
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#05070c] text-white">
      {!hasConversation && (
        <div className="pointer-events-none absolute inset-0">
          <div className="ambient-beam absolute left-[32%] top-0 h-[72vh] w-px opacity-80" />
          <div className="ambient-beam absolute left-[58%] top-8 h-[52vh] w-px opacity-50" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(95,115,255,0.12),_transparent_26%),radial-gradient(circle_at_60%_16%,_rgba(255,255,255,0.05),_transparent_12%)]" />
        </div>
      )}

      {mobileSidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      <div className="relative flex min-h-screen">
        <aside
          className={`glass-panel fixed inset-y-0 left-0 z-40 flex flex-col rounded-none transition-all duration-300 ${
            mobileSidebarOpen ? "translate-x-0" : "-translate-x-full"
          } ${
            sidebarVisible
              ? "w-[292px] border-r lg:w-[292px] lg:translate-x-0"
              : "w-[104px] border-r lg:w-[104px] lg:translate-x-0"
          }`}
        >
          <button
            type="button"
            className="absolute -right-4 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#11141c] text-slate-300 shadow-[0_8px_30px_rgba(0,0,0,0.35)] transition hover:bg-[#171b25] hover:text-white lg:inline-flex"
            aria-label={sidebarVisible ? "Collapse sidebar" : "Expand sidebar"}
            onClick={() => setSidebarVisible((current) => !current)}
          >
            {sidebarVisible ? (
              <ChevronLeft className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </button>
          <div
            className={`flex h-full flex-col overflow-hidden py-5 ${
              sidebarVisible ? "px-4" : "px-3"
            }`}
          >
            <div
              className={`flex items-center ${
                sidebarVisible ? "justify-between gap-3" : "justify-center"
              }`}
            >
              <Link
                href="/"
                className={`flex items-center ${
                  sidebarVisible ? "gap-3" : "justify-center"
                }`}
                aria-label="Cybotra home"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/[0.05] text-lg font-semibold">
                  C
                </div>
                {sidebarVisible && (
                  <div>
                    <p className="text-lg font-semibold tracking-tight text-white">
                      Cybotra
                    </p>
                    <p className="text-xs text-slate-500">by ReDefen</p>
                  </div>
                )}
              </Link>
            </div>

            {sidebarVisible ? (
              <div className="mt-5 rounded-2xl border border-white/8 bg-white/[0.04] px-3 py-2.5">
                <div className="flex items-center gap-2 text-sm text-slate-400">
                  <Search className="h-4 w-4" />
                  <span>Search chats</span>
                </div>
              </div>
            ) : (
              <div className="mt-5 flex justify-center">
                <button
                  type="button"
                  aria-label="Search chats"
                  title="Search chats"
                  className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.03] text-slate-300 transition hover:bg-white/[0.08] hover:text-white"
                >
                  <Search className="h-5 w-5" />
                </button>
              </div>
            )}

            <nav
              className={`mt-6 space-y-2 ${sidebarVisible ? "" : "flex flex-col items-center"}`}
            >
              {navigationItems.map((item) => (
                <SidebarNavItem
                  key={item.label}
                  icon={item.icon}
                  label={item.label}
                  onClick={item.onClick}
                  href={item.href}
                  external={item.external}
                  collapsed={!sidebarVisible}
                />
              ))}
            </nav>

            {sidebarVisible && (
              <div className="mt-8 space-y-6 overflow-y-auto pr-1">
                {historySessions.length > 0 && (
                  <div>
                    <p className="mb-3 text-xs font-medium uppercase tracking-[0.22em] text-slate-500">
                      Recent
                    </p>
                    <div className="space-y-2">
                      {historySessions.map((session) => (
                        <button
                          key={session.id}
                          type="button"
                          className="block w-full truncate rounded-2xl px-3 py-2 text-left text-xs leading-5 text-slate-400 transition hover:bg-white/[0.05] hover:text-slate-200"
                          onClick={() => openSession(session)}
                        >
                          {session.title}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {sidebarVisible ? (
              <div className="mt-auto rounded-2xl bg-white/[0.03] p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[linear-gradient(135deg,#f7d7a8,#8ca7ff)] text-sm font-semibold text-slate-950">
                    G
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm text-white">Guest User</p>
                    <p className="text-xs text-slate-500">
                      Free {remainingPrompts}/{promptLimit} prompts left
                    </p>
                  </div>
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.05]">
                  <div
                    className="h-full rounded-full bg-white/70 transition-all"
                    style={{ width: `${(remainingPrompts / promptLimit) * 100}%` }}
                  />
                </div>
                <Link href="/signup" className="mt-3 block">
                  <Button className="h-10 w-full rounded-xl bg-white text-slate-950 hover:bg-slate-200">
                    Continue with Google
                  </Button>
                </Link>
                <p className="mt-2 text-xs text-slate-500">
                  Sign in to save chats and continue beyond the guest limit.
                </p>
              </div>
            ) : (
              <div className="mt-auto flex justify-center pt-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[linear-gradient(135deg,#f7d7a8,#8ca7ff)] text-sm font-semibold text-slate-950 shadow-[0_8px_24px_rgba(0,0,0,0.28)]">
                  G
                </div>
              </div>
            )}
          </div>
        </aside>

        <section className="flex h-screen flex-1 flex-col overflow-hidden">
          <div className="sticky top-0 z-20 flex items-center justify-between bg-[#05070c]/95 px-4 py-4 backdrop-blur-md lg:px-5">
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/[0.04] shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] lg:hidden"
              aria-label="Open navigation"
              onClick={() => setMobileSidebarOpen(true)}
            >
              <Menu className="h-5 w-5 text-slate-200" />
            </button>

            <div className="ml-auto flex items-center gap-2">
              <Link href="/login" className="hidden sm:block">
                <Button
                  variant="ghost"
                  className="rounded-2xl text-slate-300 hover:bg-white/[0.05] hover:text-white"
                >
                  Sign in
                </Button>
              </Link>
              <Link href="/signup" className="hidden sm:block">
                <Button className="rounded-2xl bg-white text-slate-950 hover:bg-slate-200">
                  Sign up
                </Button>
              </Link>
              <button
                type="button"
                aria-label="More actions"
                className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/[0.04] shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]"
              >
                <MoreHorizontal className="h-5 w-5 text-slate-300" />
              </button>
            </div>
          </div>

          <div className="flex min-h-0 flex-1 flex-col px-4 pb-6 pt-2 sm:px-6 lg:px-10">
            <div className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col">
              {!hasConversation && (
                <div className="mx-auto max-w-3xl text-center">
                  <div className="soft-orb mx-auto h-20 w-20 rounded-full sm:h-24 sm:w-24" />
                  <h1 className="mt-7 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                    {greeting}, welcome to Cybotra.
                  </h1>
                  <p className="mt-3 text-2xl font-medium tracking-tight text-slate-200 sm:text-4xl">
                    Can I help you with anything?
                  </p>
                  <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">
                    A calmer Cybotra home for fast security questions, cleaner prompt
                    entry, and a more focused analyst workflow.
                  </p>
                </div>
              )}

              <div className={`mx-auto flex min-h-0 w-full max-w-[72rem] flex-1 flex-col ${hasConversation ? "mt-4" : "mt-8"}`}>
                <div className="min-h-0 flex-1 overflow-hidden pb-5">
                  {hasConversation ? (
                    <div className="flex h-full min-h-0 flex-col">
                      <div className="mb-4 flex items-center justify-end gap-4">
                        <div className="hidden rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-slate-300 md:block">
                          {mode} • {depth}
                        </div>
                      </div>

                      <div
                        ref={conversationScrollRef}
                        className="min-h-0 flex-1 overflow-y-auto pr-1"
                      >
                        <div className="space-y-6 font-[family:var(--font-reading)]">
                        {messages.map((message) => (
                          <div key={message.id} className="space-y-2">
                            <div className="flex items-center gap-2 text-xs text-slate-500">
                              <span>{message.role === "user" ? "User" : "Cybotra"}</span>
                              <span className="text-slate-600">•</span>
                              <span>
                                {new Date(Number(message.id.split("-")[0] || message.id)).toLocaleTimeString([], {
                                  hour: "numeric",
                                  minute: "2-digit",
                                })}
                              </span>
                              {message.role === "assistant" && message.status === "loading" && (
                                <>
                                  <span className="text-slate-600">•</span>
                                  <span className="text-slate-400">Thinking</span>
                                </>
                              )}
                              {message.status === "error" && (
                                <>
                                  <span className="text-slate-600">•</span>
                                  <span className="text-red-300">Error</span>
                                </>
                              )}
                            </div>

                            <div
                              className={`max-w-[90%] whitespace-pre-wrap rounded-[22px] px-4 py-3 text-[15px] leading-8 tracking-[0.01em] ${
                                message.role === "user"
                                  ? "ml-auto border border-white/10 bg-white/[0.08] text-white"
                                  : message.status === "error"
                                    ? "border border-red-400/20 bg-red-500/10 text-red-100"
                                    : "bg-white/[0.02] text-slate-100"
                              }`}
                            >
                              {message.role === "assistant" && message.status === "loading" ? (
                                <div className="flex items-center gap-3 text-slate-300">
                                  <span className="inline-flex h-2.5 w-2.5 animate-pulse rounded-full bg-white/80" />
                                  <p>Working on your request and waiting for the Gemini response.</p>
                                </div>
                              ) : (
                                message.content
                              )}
                            </div>

                            {message.role === "assistant" && message.status === "done" && (
                              <div className="space-y-3">
                                <div className="flex items-center gap-2 text-slate-400">
                                  <button
                                    type="button"
                                    aria-label="Copy response"
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.03] transition hover:bg-white/[0.08] hover:text-white"
                                    onClick={() => void handleCopyResponse(message.content)}
                                  >
                                    <Copy className="h-4 w-4" />
                                  </button>
                                  <button
                                    type="button"
                                    aria-label="Share response"
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.03] transition hover:bg-white/[0.08] hover:text-white"
                                    onClick={() => void handleShareResponse(message.content)}
                                  >
                                    <Share2 className="h-4 w-4" />
                                  </button>
                                  <button
                                    type="button"
                                    aria-label="Read response aloud"
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.03] transition hover:bg-white/[0.08] hover:text-white"
                                    onClick={() => handleReadAloud(message.content)}
                                  >
                                    <Volume2 className="h-4 w-4" />
                                  </button>
                                </div>
                                <p className="text-xs text-slate-500">
                                  Verify important details before acting. AI can be wrong.
                                </p>
                              </div>
                            )}
                          </div>
                        ))}
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="z-10 mt-auto shrink-0 bg-[linear-gradient(180deg,rgba(5,7,12,0),rgba(5,7,12,0.94)_18%,rgba(5,7,12,1)_100%)] pt-6">
                  <PromptComposer
                    prompt={prompt}
                    onPromptChange={setPrompt}
                    files={files}
                    onFilesChange={setFiles}
                    onSubmit={handleSubmit}
                    isAnalyzing={isAnalyzing}
                    mode={mode}
                    onModeChange={setMode}
                    depth={depth}
                    onDepthChange={setDepth}
                    disabled={isGuestLimitReached}
                    disabledMessage="Guest free limit reached. Continue with Google to keep chatting."
                  />

                </div>

                {!hasConversation && preview ? (
                    <div className="glass-panel rounded-[24px] p-5">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="text-xs uppercase tracking-[0.22em] text-slate-500">
                            {preview.title}
                          </p>
                          <div className="mt-2 text-sm leading-6 text-slate-300">
                            <p>{preview.summary}</p>
                          </div>
                        </div>
                        <div className="hidden rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-slate-300 md:block">
                          {mode} • {depth}
                        </div>
                      </div>
                      <p className="mt-4 text-sm text-slate-500">{preview.source}</p>
                    </div>
                  ) : null}
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
