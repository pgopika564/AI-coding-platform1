import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "./App.css";
import { useState, useRef, useEffect } from "react";

function App() {
  const [prompt, setPrompt] = useState("");

  // 💾 LOAD FROM LOCALSTORAGE (STEP 31)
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

  // 💾 SAVE CHAT (STEP 31)
  useEffect(() => {
    localStorage.setItem("chat", JSON.stringify(messages));
  }, [messages]);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    const currentPrompt = prompt;

    const userMessage = {
      role: "user",
      text: currentPrompt,
    };

    setMessages((prev) => [...prev, userMessage]);
    setPrompt("");

    try {
      setLoading(true);

      const res = await fetch("http://localhost:5000/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt: currentPrompt }),
      });

      const data = await res.json();

      const aiMessage = {
        role: "ai",
        text: data.result || "No response",
      };

      setMessages((prev) => [...prev, aiMessage]);

    } catch (error) {
      console.error(error);

      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: "Something went wrong 😭",
        },
      ]);

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`container ${dark ? "dark" : ""}`}>

      <h2>🔥 AI Coding Platform</h2>
      <p>Generate AI-powered responses instantly.</p>

      {/* 🌙 DARK MODE */}
      <button onClick={() => setDark(!dark)}>
        {dark ? "☀️ Light Mode" : "🌙 Dark Mode"}
      </button>

      {/* 🧹 CLEAR CHAT + STORAGE */}
      <button
        onClick={() => {
          setMessages([]);
          localStorage.removeItem("chat");
        }}
      >
        Clear Chat
      </button>

      {/* CHAT BOX */}
      <div className="response-box">

        {messages.map((msg, i) => (
          <div
            key={i}
            className={msg.role === "user" ? "user" : "ai"}
          >
            <b>{msg.role === "user" ? "👤 You" : "🤖 AI"}</b>

            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {msg.text}
            </ReactMarkdown>

            {msg.role === "ai" && (
              <button
                onClick={() =>
                  navigator.clipboard.writeText(msg.text)
                }
              >
                copy
              </button>
            )}
          </div>
        ))}

        <div ref={bottomRef}></div>

        {loading && <p>🤖 AI is typing...</p>}
      </div>

      {/* INPUT */}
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