import { useState, useRef, useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Bot, X, Send, Sparkles, User, Loader2, Trash2 } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface Props {
  context: Record<string, unknown>;
}

const SUGGESTIONS = [
  "Explain my current prediction",
  "What is a Bayesian Network?",
  "Explain Enumeration vs Likelihood Weighting",
  "How can attendance affect performance?",
];

export function AIAssistant({ context }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hello! I'm BayesMind AI Assistant. I can explain Bayesian Networks, analyze your current prediction, and help you understand the inference algorithms. What would you like to know?",
    },
  ]);

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, isOpen]);

  const sendMessage = async (text?: string) => {
    const question = (text ?? input).trim();

    if (!question || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: question }]);

    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/.netlify/functions/ai-assistant", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: question,
          context,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to get a response from AI.");
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.answer || "No response generated.",
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            error instanceof Error
              ? `Sorry, ${error.message}`
              : "Something went wrong. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  return (
    <>
      {/* Floating AI Button */}
      <motion.button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="fixed bottom-6 right-6 z-[100] w-14 h-14 rounded-2xl flex items-center justify-center text-white"
        style={{
          background:
            "linear-gradient(135deg, var(--brand-primary), var(--brand-cyan))",
          boxShadow: "0 8px 30px rgba(118,87,246,0.4)",
        }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        aria-label="Open BayesMind AI Assistant"
      >
        {isOpen ? <X size={24} /> : <Bot size={25} />}
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-4 sm:right-6 z-[100] w-[calc(100%-2rem)] sm:w-[390px] h-[min(600px,calc(100vh-8rem))] rounded-2xl overflow-hidden flex flex-col"
            style={{
              background: "var(--sidebar-bg)",
              border: "1px solid var(--glass-border)",
              boxShadow: "0 20px 70px rgba(0,0,0,0.35)",
              backdropFilter: "blur(24px)",
            }}
          >
            {/* Header */}
            <div
              className="px-4 py-4 flex items-center justify-between border-b"
              style={{
                borderColor: "var(--glass-border)",
                background: "var(--control-bg)",
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{
                    background:
                      "linear-gradient(135deg, var(--brand-primary), var(--brand-cyan))",
                  }}
                >
                  <Sparkles size={20} color="white" />
                </div>

                <div>
                  <h3
                    className="font-bold text-sm"
                    style={{ color: "var(--text-primary)" }}
                  >
                    BayesMind AI
                  </h3>
                  <p
                    className="text-xs"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    AI-Powered Learning Assistant
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setMessages([
                      {
                        role: "assistant",
                        content:
                          "Hello! I'm BayesMind AI Assistant. What would you like to learn today?",
                      },
                    ])
                  }
                  className="p-2 rounded-lg"
                  style={{ color: "var(--text-secondary)" }}
                  aria-label="Clear conversation"
                  title="Clear conversation"
                >
                  <Trash2 size={17} />
                </button>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-2 rounded-lg"
                  style={{ color: "var(--text-secondary)" }}
                  aria-label="Close assistant"
                >
                  <X size={19} />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div
              className="flex-1 overflow-y-auto p-4 space-y-4"
              style={{ color: "var(--text-primary)" }}
            >
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex gap-2.5 ${
                    message.role === "user" ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  <div
                    className="w-8 h-8 shrink-0 rounded-lg flex items-center justify-center"
                    style={{
                      background:
                        message.role === "assistant"
                          ? "var(--brand-primary-15)"
                          : "var(--control-bg)",
                    }}
                  >
                    {message.role === "assistant" ? (
                      <Bot size={17} />
                    ) : (
                      <User size={17} />
                    )}
                  </div>

                  <div
                    className="max-w-[82%] rounded-2xl px-3.5 py-3 text-sm leading-relaxed whitespace-pre-wrap break-words"
                    style={{
                      background:
                        message.role === "assistant"
                          ? "var(--control-bg)"
                          : "var(--brand-primary-15)",
                      border: "1px solid var(--glass-border)",
                    }}
                  >
                    {message.content}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-2 text-sm">
                  <Loader2
                    size={17}
                    className="animate-spin"
                    style={{ color: "var(--brand-cyan)" }}
                  />
                  <span style={{ color: "var(--text-secondary)" }}>
                    Thinking...
                  </span>
                </div>
              )}

              <div ref={bottomRef} />
            </div>

            {/* Suggestions */}
            {messages.length === 1 && (
              <div className="px-4 pb-3 flex flex-wrap gap-2">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    type="button"
                    key={suggestion}
                    onClick={() => sendMessage(suggestion)}
                    disabled={loading}
                    className="text-xs px-3 py-2 rounded-xl border text-left"
                    style={{
                      borderColor: "var(--glass-border)",
                      color: "var(--text-secondary)",
                      background: "var(--control-bg)",
                    }}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void sendMessage();
              }}
              className="p-3 border-t flex items-end gap-2"
              style={{ borderColor: "var(--glass-border)" }}
            >
              <textarea
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    void sendMessage();
                  }
                }}
                placeholder="Ask anything about BayesMind..."
                rows={1}
                className="flex-1 resize-none rounded-xl px-3 py-3 text-sm outline-none"
                style={{
                  background: "var(--control-bg)",
                  color: "var(--text-primary)",
                  border: "1px solid var(--glass-border)",
                  maxHeight: "100px",
                }}
              />

              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="w-11 h-11 shrink-0 rounded-xl flex items-center justify-center text-white disabled:opacity-40"
                style={{
                  background:
                    "linear-gradient(135deg, var(--brand-primary), var(--brand-cyan))",
                }}
                aria-label="Send message"
              >
                {loading ? (
                  <Loader2 size={19} className="animate-spin" />
                ) : (
                  <Send size={18} />
                )}
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
