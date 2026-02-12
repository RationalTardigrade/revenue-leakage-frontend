export type ChatResponse = {
  reply: string;
  investigation?: any;
  draft?: any;
  created?: any;
  audit?: any;
};

export async function sendChat(sessionId: string, message: string): Promise<ChatResponse> {
  const res = await fetch("http://localhost:8000/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ session_id: sessionId, message }),
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Backend error ${res.status}: ${txt}`);
  }
  return res.json();
}
