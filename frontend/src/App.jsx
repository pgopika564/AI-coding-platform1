import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "./App.css";
import { useState, useRef, useEffect } from "react";

function App() {
  const [mode, setMode] = useState("landing"); // landing | chat
  const [prompt, setPrompt] = useState("");

  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem("chat");
    return saved ? JSON.parse(saved) : [];
  });

  const [loading, setLoading] = useState(false);
  const [dark, setDark] = useState(false);

  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    localStorage.setItem("chat", JSON.stringify(messages));
  }, [messages]);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    const currentPrompt = prompt;

    setMessages((prev) => [
      ...prev,
      { role: "user", text: currentPrompt },
    ]);

    setPrompt("");

    try {
      setLoading(true);

      const res = await fetch("http://localhost:5000/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: currentPrompt }),
      });

      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        { role: "ai", text: data.result || "No response" },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: "Something went wrong 😭" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- LANDING PAGE ---------------- */
  if (mode === "landing") {
    return (
      <div className={`landing ${dark ? "dark" : ""}`}>

        {/* NAV */}
        <nav className="nav">
          <h2>⚡ AI Coding Platform</h2>

          <div>
            <button onClick={() => setDark(!dark)}>
              {dark ? "☀️ Light" : "🌙 Dark"}
            </button>

            <button onClick={() => setMode("chat")}>
              Try AI Chat
            </button>
          </div>
        </nav>

        {/* HERO */}
        <section className="hero">
          <h1>Build Code Faster with AI 🚀</h1>
          <p>
            Your smart AI assistant that writes, fixes, and explains code instantly.
          </p>

          <button onClick={() => setMode("chat")}>
            Start Chat
          </button>
        </section>

        {/* FEATURES */}
        <section className="features">
          <div className="card">⚡ Fast AI Responses</div>
          <div className="card">🤖 Smart Code Assistant</div>
          <div className="card">💾 Save Chat History</div>
        </section>

        {/* FOOTER */}
        <footer>
          © 2026 AI Coding Platform 🚀
        </footer>

      </div>
    );
  }

  /* ---------------- CHAT PAGE ---------------- */
  return (
    <div className={`container ${dark ? "dark" : ""}`}>

      <div className="topbar">
        <button onClick={() => setMode("landing")}>⬅ Back</button>

        <h2>🔥 AI Chat</h2>

        <button onClick={() => setDark(!dark)}>
          {dark ? "☀️" : "🌙"}
        </button>
      </div>

      <button
        onClick={() => {
          setMessages([]);
          localStorage.removeItem("chat");
        }}
      >
        Clear Chat
      </button>

      <div className="response-box">
        {messages.map((msg, i) => (
          <div key={i} className={msg.role}>
            <b>{msg.role === "user" ? "👤 You" : "🤖 AI"}</b>

            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {msg.text}
            </ReactMarkdown>

            {msg.role === "ai" && (
              <button
                onClick={() => navigator.clipboard.writeText(msg.text)}
              >
                copy
              </button>
            )}
          </div>
        ))}

        <div ref={bottomRef}></div>

        {loading && <p>🤖 AI is typing...</p>}
      </div>

      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleGenerate();
          }
        }}
        placeholder="Type your prompt..."
      />

      <button onClick={handleGenerate} disabled={loading || !prompt.trim()}>
        {loading ? "Generating..." : "Generate"}
      </button>

    </div>
  );
}

export default App;