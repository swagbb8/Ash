"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(event: FormEvent) {
    event.preventDefault();
    const content = input.trim();
    if (!content || loading) return;

    const nextMessages: Message[] = [...messages, { role: "user", content }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Request failed");

      setMessages([...nextMessages, { role: "assistant", content: data.content }]);
    } catch (error) {
      setMessages([
        ...nextMessages,
        {
          role: "assistant",
          content:
            error instanceof Error
              ? `Error: ${error.message}`
              : "Error: Could not reach ChatGPT.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <section className="chat-shell">
        <header>
          <div className="brand">
            <span className="brand-mark">A</span>
            <span>Ash</span>
          </div>
          {messages.length > 0 && (
            <button className="clear" onClick={() => setMessages([])}>
              Clear
            </button>
          )}
        </header>

        <div className="messages" aria-live="polite">
          {messages.length === 0 ? (
            <div className="empty">
              <div className="empty-mark">A</div>
              <h1>How can I help?</h1>
            </div>
          ) : (
            messages.map((message, index) => (
              <article className={`message ${message.role}`} key={index}>
                <div className="avatar">
                  {message.role === "user" ? "You" : "A"}
                </div>
                <p>{message.content}</p>
              </article>
            ))
          )}
          {loading && (
            <article className="message assistant">
              <div className="avatar">A</div>
              <div className="typing" aria-label="Thinking">
                <span />
                <span />
                <span />
              </div>
            </article>
          )}
          <div ref={endRef} />
        </div>

        <form onSubmit={sendMessage}>
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Message Ash..."
            aria-label="Message"
            autoFocus
          />
          <button type="submit" disabled={!input.trim() || loading} aria-label="Send">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 20V4m0 0-6 6m6-6 6 6" />
            </svg>
          </button>
        </form>
      </section>
    </main>
  );
}
