"use client";

import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  useTransition,
} from "react";
import {
  MessageCircle,
  X,
  Send,
  Bot,
  Minimize2,
  RotateCcw,
  Sparkles,
} from "lucide-react";

// ── Types ──────────────────────────────────────────────────────────────────

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  isError?: boolean;
}

type ChatStatus = "idle" | "loading" | "error";

// ── Welcome Message ────────────────────────────────────────────────────────

const WELCOME_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi there! 👋 I'm **Kai**, your Skill-Capital AI guide.\n\nI can help you with:\n- 🎯 Choosing the right course\n- 📅 Batch timings & fees\n- 💼 Placement support details\n- 🎓 Curriculum & projects\n\nWhat would you like to know?",
  timestamp: new Date(),
};

// ── Quick Replies ──────────────────────────────────────────────────────────

const QUICK_REPLIES = [
  "What courses do you offer?",
  "Tell me about placement support",
  "What's the fee structure?",
  "How do I enroll?",
];

// ── Markdown-like renderer ─────────────────────────────────────────────────

function renderContent(content: string) {
  const lines = content.split("\n");
  return lines.map((line, i) => {
    // Bold
    const formatted = line.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
    if (line.startsWith("- ") || line.startsWith("• ")) {
      return (
        <div key={i} className="flex items-start gap-1.5 my-0.5">
          <span className="text-[#e8ff00] mt-1 text-xs">▸</span>
          <span
            dangerouslySetInnerHTML={{
              __html: formatted.replace(/^[-•]\s/, ""),
            }}
          />
        </div>
      );
    }
    if (line === "") return <div key={i} className="h-1.5" />;
    return (
      <p key={i} dangerouslySetInnerHTML={{ __html: formatted }} />
    );
  });
}

// ── Typing Indicator ───────────────────────────────────────────────────────

function TypingIndicator() {
  return (
    <div className="flex items-end gap-2 mb-3">
      <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
        style={{ background: "rgba(232,255,0,0.1)", border: "1px solid rgba(232,255,0,0.2)" }}>
        <Bot size={12} className="text-[#e8ff00]" />
      </div>
      <div className="chat-message-bot px-4 py-3 flex items-center gap-1">
        <span className="typing-dot w-1.5 h-1.5 rounded-full bg-white/40 inline-block" />
        <span className="typing-dot w-1.5 h-1.5 rounded-full bg-white/40 inline-block" />
        <span className="typing-dot w-1.5 h-1.5 rounded-full bg-white/40 inline-block" />
      </div>
    </div>
  );
}

// ── Message Bubble ─────────────────────────────────────────────────────────

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";

  return (
    <div className={`flex items-end gap-2 mb-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}>
      {!isUser && (
        <div
          className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
          style={{ background: "rgba(232,255,0,0.1)", border: "1px solid rgba(232,255,0,0.2)" }}
        >
          <Bot size={12} className="text-[#e8ff00]" />
        </div>
      )}
      <div
        className={`max-w-[82%] px-3.5 py-2.5 text-xs leading-relaxed ${
          isUser ? "chat-message-user" : "chat-message-bot"
        } ${message.isError ? "border-red-500/30 bg-red-950/30" : ""}`}
      >
        {isUser ? (
          <p>{message.content}</p>
        ) : (
          <div className="space-y-0.5">{renderContent(message.content)}</div>
        )}
      </div>
    </div>
  );
}

// ── Main ChatBot Component ─────────────────────────────────────────────────

export default function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<ChatStatus>("idle");
  const [hasUnread, setHasUnread] = useState(false);
  const [isPending, startTransition] = useTransition();

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // ── Auto-scroll ──────────────────────────────────────────────────────

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    if (isOpen && !isMinimized) {
      scrollToBottom();
      inputRef.current?.focus();
    }
  }, [messages, isOpen, isMinimized, scrollToBottom]);

  // ── Show unread indicator after a delay ─────────────────────────────

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!isOpen) setHasUnread(true);
    }, 4000);
    return () => clearTimeout(timer);
  }, [isOpen]);

  // ── Open handler ─────────────────────────────────────────────────────

  const handleOpen = useCallback(() => {
    setIsOpen(true);
    setIsMinimized(false);
    setHasUnread(false);
  }, []);

  // ── Reset conversation ───────────────────────────────────────────────

  const handleReset = useCallback(() => {
    abortControllerRef.current?.abort();
    setMessages([WELCOME_MESSAGE]);
    setInput("");
    setStatus("idle");
    setTimeout(() => inputRef.current?.focus(), 100);
  }, []);

  // ── Generate unique ID ───────────────────────────────────────────────

  const genId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

  // ── Send message ─────────────────────────────────────────────────────

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || status === "loading") return;

      const userMessage: ChatMessage = {
        id: genId(),
        role: "user",
        content: content.trim(),
        timestamp: new Date(),
      };

      startTransition(() => {
        setMessages((prev) => [...prev, userMessage]);
        setInput("");
        setStatus("loading");
      });

      // Build history for API
      const history = [
        ...messages.filter((m) => m.id !== "welcome"),
        userMessage,
      ].map((m) => ({ role: m.role, content: m.content }));

      abortControllerRef.current = new AbortController();

      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: history }),
          signal: abortControllerRef.current.signal,
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        // Handle streaming response
        const reader = response.body?.getReader();
        if (!reader) throw new Error("No response body");

        const assistantId = genId();
        let fullContent = "";

        // Insert placeholder
        setMessages((prev) => [
          ...prev,
          {
            id: assistantId,
            role: "assistant",
            content: "",
            timestamp: new Date(),
          },
        ]);
        setStatus("idle");

        const decoder = new TextDecoder();
        let done = false;

        while (!done) {
          const { value, done: streamDone } = await reader.read();
          done = streamDone;

          if (value) {
            const chunk = decoder.decode(value, { stream: !done });
            const lines = chunk.split("\n");

            for (const line of lines) {
              if (line.startsWith("data: ")) {
                const data = line.slice(6).trim();
                if (data === "[DONE]") continue;
                try {
                  const parsed = JSON.parse(data);
                  const delta =
                    parsed.choices?.[0]?.delta?.content ??
                    parsed.delta?.text ??
                    "";
                  if (delta) {
                    fullContent += delta;
                    setMessages((prev) =>
                      prev.map((m) =>
                        m.id === assistantId
                          ? { ...m, content: fullContent }
                          : m
                      )
                    );
                  }
                } catch {
                  // Non-JSON line, skip
                }
              }
            }
          }
        }

        // Fallback: if content is still empty after streaming, show error
        if (!fullContent) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    content:
                      "I'm having trouble connecting right now. Please try again or contact us directly at support@skill-capital.in",
                    isError: true,
                  }
                : m
            )
          );
        }
      } catch (err: unknown) {
        if (err instanceof Error && err.name === "AbortError") return;

        const errorMessage: ChatMessage = {
          id: genId(),
          role: "assistant",
          content:
            "Sorry, I couldn't connect to the server. Please try again or reach us at **support@skill-capital.in** 📧",
          timestamp: new Date(),
          isError: true,
        };
        setMessages((prev) => [...prev, errorMessage]);
        setStatus("error");
      }
    },
    [messages, status]
  );

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      sendMessage(input);
    },
    [input, sendMessage]
  );

  const handleQuickReply = useCallback(
    (reply: string) => {
      sendMessage(reply);
    },
    [sendMessage]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        sendMessage(input);
      }
    },
    [input, sendMessage]
  );

  // ── Render ────────────────────────────────────────────────────────────

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {/* ── Chat Window ── */}
      {isOpen && !isMinimized && (
        <div
          className="flex flex-col rounded-2xl overflow-hidden shadow-2xl"
          style={{
            width: "360px",
            height: "520px",
            background: "#0e0e0e",
            border: "1px solid rgba(255,255,255,0.1)",
            boxShadow:
              "0 25px 60px rgba(0,0,0,0.7), 0 0 0 1px rgba(232,255,0,0.08)",
          }}
        >
          {/* Header */}
          <div
            className="flex items-center justify-between px-4 py-3 flex-shrink-0"
            style={{
              background: "linear-gradient(90deg, #111 0%, #0d0d0d 100%)",
              borderBottom: "1px solid rgba(255,255,255,0.07)",
            }}
          >
            <div className="flex items-center gap-2.5">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center"
                style={{
                  background: "rgba(232,255,0,0.12)",
                  border: "1px solid rgba(232,255,0,0.25)",
                }}
              >
                <Sparkles size={15} className="text-[#e8ff00]" />
              </div>
              <div>
                <p
                  className="text-sm font-bold text-white"
                  style={{ fontFamily: "var(--font-rajdhani)" }}
                >
                  Kai — AI Guide
                </p>
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[10px] text-white/40">
                    Always online
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={handleReset}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-white/30 hover:text-white/60 hover:bg-white/5 transition-all"
                title="Reset conversation"
              >
                <RotateCcw size={13} />
              </button>
              <button
                onClick={() => setIsMinimized(true)}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-white/30 hover:text-white/60 hover:bg-white/5 transition-all"
                title="Minimize"
              >
                <Minimize2 size={13} />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-white/30 hover:text-white/60 hover:bg-white/5 transition-all"
                title="Close"
              >
                <X size={14} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            className="flex-1 overflow-y-auto px-4 py-4"
            style={{ scrollbarWidth: "thin" }}
          >
            {messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            {status === "loading" && <TypingIndicator />}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Replies — show only when no user messages yet */}
          {messages.length === 1 && (
            <div className="px-4 pb-2 flex-shrink-0">
              <div className="flex flex-wrap gap-1.5">
                {QUICK_REPLIES.map((reply) => (
                  <button
                    key={reply}
                    onClick={() => handleQuickReply(reply)}
                    disabled={status === "loading"}
                    className="text-[11px] px-2.5 py-1.5 rounded-full text-white/60 hover:text-white transition-all disabled:opacity-40"
                    style={{
                      background: "rgba(255,255,255,0.05)",
                      border: "1px solid rgba(255,255,255,0.08)",
                    }}
                  >
                    {reply}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div
            className="px-4 py-3 flex-shrink-0"
            style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}
          >
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about courses, fees, placement…"
                disabled={status === "loading"}
                className="flex-1 bg-transparent text-xs text-white placeholder:text-white/25 outline-none disabled:opacity-50"
                style={{ fontFamily: "var(--font-inter)" }}
              />
              <button
                type="submit"
                disabled={!input.trim() || status === "loading" || isPending}
                className="w-8 h-8 rounded-xl flex items-center justify-center transition-all disabled:opacity-30 flex-shrink-0"
                style={{
                  background: input.trim() ? "#e8ff00" : "rgba(232,255,0,0.1)",
                  color: input.trim() ? "#0a0a0a" : "rgba(232,255,0,0.4)",
                }}
              >
                <Send size={13} />
              </button>
            </form>
            <p className="text-center text-[9px] text-white/15 mt-2">
              Powered by Skill-Capital AI
            </p>
          </div>
        </div>
      )}

      {/* ── Minimized pill ── */}
      {isOpen && isMinimized && (
        <button
          onClick={() => setIsMinimized(false)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-full shadow-lg transition-all hover:scale-105"
          style={{
            background: "#0e0e0e",
            border: "1px solid rgba(232,255,0,0.3)",
            boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
          }}
        >
          <Sparkles size={14} className="text-[#e8ff00]" />
          <span
            className="text-xs text-white/80"
            style={{ fontFamily: "var(--font-rajdhani)" }}
          >
            Kai — AI Guide
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        </button>
      )}

      {/* ── Floating toggle button ── */}
      {!isOpen && (
        <button
          onClick={handleOpen}
          className="w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition-all hover:scale-110 active:scale-95 relative"
          style={{
            background: "linear-gradient(135deg, #e8ff00 0%, #b8cc00 100%)",
            boxShadow: "0 8px 32px rgba(232,255,0,0.3), 0 2px 8px rgba(0,0,0,0.4)",
          }}
          aria-label="Open AI chat assistant"
        >
          <MessageCircle size={24} className="text-[#0a0a0a]" />
          {hasUnread && (
            <span
              className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold text-[#0a0a0a]"
              style={{ background: "#ff4444" }}
            >
              1
            </span>
          )}
        </button>
      )}
    </div>
  );
}
