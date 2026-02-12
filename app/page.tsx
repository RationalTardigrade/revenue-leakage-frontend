"use client";

import { useEffect, useMemo, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { sendChat, type ChatResponse } from "../lib/api";

type Msg = { role: "user" | "assistant"; text: string };

export default function Page() {
  const [sessionId, setSessionId] = useState("");
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", text: "Hi! Try: `Investigate plan P-1001`" },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [lastDraft, setLastDraft] = useState<any>(null);

  useEffect(() => {
    const key = "rev_leak_session_id";
    const existing = localStorage.getItem(key);
    if (existing) setSessionId(existing);
    else {
      const id = uuidv4();
      localStorage.setItem(key, id);
      setSessionId(id);
    }
  }, []);

  async function onSend(text: string) {
    const trimmed = text.trim();
    if (!trimmed || !sessionId) return;

    setMessages((m) => [...m, { role: "user", text: trimmed }]);
    setInput("");
    setBusy(true);

    try {
      const resp: ChatResponse = await sendChat(sessionId, trimmed);
      setMessages((m) => [...m, { role: "assistant", text: resp.reply }]);

      if (resp.draft) setLastDraft(resp.draft);
      if (resp.created) setLastDraft(null);
    } catch (e: any) {
      setMessages((m) => [...m, { role: "assistant", text: `Error: ${e.message}` }]);
    } finally {
      setBusy(false);
    }
  }

  const canApply = useMemo(() => !!lastDraft, [lastDraft]);

  return (
    <main className="min-h-screen bg-slate-50 text-black">
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-semibold">Revenue Leakage Agent (POC)</h1>
          <div className="mt-1 text-sm">
            Session: <code className="rounded bg-white px-2 py-1 border">{sessionId || "..."}</code>
          </div>
        </div>

        <div className="rounded-2xl border bg-white p-4">
          <div className="h-[60vh] overflow-y-auto space-y-3 pr-1">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl border px-4 py-3 shadow-sm
                    ${m.role === "user" ? "bg-sky-50 border-sky-200" : "bg-white border-slate-200"}`}
                >
                  <div className="mb-1 text-xs">
                    {m.role === "user" ? "You" : "Agent"}
                  </div>
                  <div className="text-sm">{m.text}</div>
                </div>
              </div>
            ))}
          </div>

          {canApply && (
            <div className="mt-4 rounded-2xl border border-dashed border-slate-400 bg-slate-50 p-4">
              <div className="text-sm">
                Pending draft:{" "}
                <code className="rounded bg-white px-2 py-1 border">{lastDraft.action_type}</code>{" "}
                <span className="">(requires explicit approval)</span>
              </div>

              <button
                onClick={() => onSend("Yes, apply it")}
                disabled={busy}
                className={`mt-3 inline-flex items-center rounded-xl border px-4 py-2 text-sm font-medium
                  ${busy ? "bg-slate-200 cursor-not-allowed" : "bg-white hover:bg-slate-100"}`}
              >
                Yes, apply it
              </button>
            </div>
          )}

          <div className="mt-4 flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") onSend(input);
              }}
              placeholder="Try: Investigate plan P-1001"
              className="flex-1 rounded-xl border px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-sky-200"
            />
            <button
              onClick={() => onSend(input)}
              disabled={busy}
              className={`rounded-xl border px-4 py-3 text-sm font-medium
                ${busy ? "bg-slate-200 cursor-not-allowed" : "bg-white hover:bg-slate-100"}`}
            >
              Send
            </button>
          </div>

          <div className="mt-3 text-xs text-slate-600">
            <div className="mb-2">Suggestions (click to send):</div>
            <div className="flex flex-wrap gap-2">
              {[
                "Investigate plan P-1001",
                "Propose fix for underbilled",
                "Propose fix for missing invoice",
              ].map((s) => (
                <button
                  key={s}
                  onClick={() => onSend(s)}
                  disabled={busy}
                  className={`rounded-full border px-3 py-1 text-xs
                    ${busy ? "bg-slate-200 text-slate-600 cursor-not-allowed" : "bg-white hover:bg-slate-100"}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

        </div>
      </div>
    </main>
  );
}
