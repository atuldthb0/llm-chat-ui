export async function POST(req) {
  const { messages } = await req.json();

  console.log("Backend",messages)

  const ollamaRes = await fetch("http://localhost:11434/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "llama3.2:3b",
      messages: messages,
      stream: true
    })
  });

  // Stream Ollama's response straight through to the browser
  return new Response(ollamaRes.body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" }
  });
}