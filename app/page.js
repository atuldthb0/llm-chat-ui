"use client";
import { useState } from "react";

export default function Home() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendMessage() {
    if (!input.trim()) return;

    console.log("frontend",messages)

    const newMessages = [...messages, { role: "user", content: input }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: newMessages })
    });

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let assistantReply = "";

    // Add an empty assistant message we'll fill in as tokens stream
    setMessages([...newMessages, { role: "assistant", content: "" }]);

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      console.log("frontend",value)

      const chunk = decoder.decode(value);

      console.log("frontend chunk",chunk)


      // Ollama streams one JSON object per line
      const lines = chunk.split("\n").filter(Boolean);
      for (const line of lines) {
        try {
          const parsed = JSON.parse(line);
          assistantReply += parsed.message.content;
          setMessages([...newMessages, { role: "assistant", content: assistantReply }]);
        } catch (e) {
          // incomplete JSON chunk, ignore and wait for more data
        }
      }
    }

    setLoading(false);
  }

  return (
    <main style={{ maxWidth: 600, margin: "40px auto", fontFamily: "sans-serif" }}>
      <h1>Local Llama Chat</h1>

      <div style={{ border: "1px solid #ccc", borderRadius: 8, padding: 16, minHeight: 300, marginBottom: 16 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ marginBottom: 10 }}>
            <strong>{m.role === "user" ? "You" : "Llama"}:</strong> {m.content}
          </div>
        ))}
        {loading && <div><em>thinking…</em></div>}
      </div>

      <div style={{ display: "flex", gap: 8 }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          style={{ flex: 1, padding: 8 }}
          placeholder="Ask something..."
        />
        <button onClick={sendMessage}>Send</button>
      </div>
    </main>
  );
}