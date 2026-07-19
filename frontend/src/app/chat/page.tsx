"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { authService } from "@/lib/auth";
import Link from "next/link";

interface Message { id: string; role: string; content: string; created_at: string; }
interface Session { id: string; title: string; updated_at: string; }

export default function ChatPage() {
  const router = useRouter();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [activeSession, setActiveSession] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!authService.isLoggedIn()) { router.push("/login"); return; }
    loadSessions();
  }, [router]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  async function loadSessions() {
    const res = await api.get("/chat/sessions");
    setSessions(res.data);
  }

  async function newSession() {
    const res = await api.post("/chat/sessions", { title: "New Chat" });
    setSessions(prev => [res.data, ...prev]);
    setActiveSession(res.data.id);
    setMessages([]);
  }

  async function loadSession(id: string) {
    setActiveSession(id);
    const res = await api.get(`/chat/sessions/${id}`);
    setMessages(res.data.messages);
  }

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || !activeSession) return;
    const userMsg = input.trim();
    setInput("");
    setMessages(prev => [...prev, { id: Date.now().toString(), role: "user", content: userMsg, created_at: new Date().toISOString() }]);
    setLoading(true);
    try {
      const res = await api.post(`/chat/sessions/${activeSession}/message`, { content: userMsg });
      setMessages(prev => [...prev, res.data]);
      loadSessions();
    } finally { setLoading(false); }
  }

  return (
    <div className="flex h-screen bg-slate-900">
      {/* Sidebar */}
      <div className="w-72 bg-slate-800 flex flex-col">
        <div className="p-4 border-b border-slate-700">
          <Link href="/dashboard" className="text-slate-400 text-sm hover:text-white">← Dashboard</Link>
          <h2 className="text-white font-semibold mt-2">AI Chat</h2>
        </div>
        <div className="p-3">
          <button onClick={newSession} className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg text-sm font-medium transition">
            + New Chat
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          {sessions.map(s => (
            <button key={s.id} onClick={() => loadSession(s.id)}
              className={`w-full text-left p-3 rounded-lg mb-1 text-sm transition ${activeSession === s.id ? "bg-slate-600 text-white" : "text-slate-300 hover:bg-slate-700"}`}>
              {s.title}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {!activeSession ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="text-6xl mb-4">💬</div>
              <h2 className="text-white text-2xl font-bold mb-2">Enterprise AI Assistant</h2>
              <p className="text-slate-400 mb-6">Ask anything about your company, tasks, or get help with work</p>
              <button onClick={newSession} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition">
                Start New Chat
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.map(msg => (
                <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-2xl px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                    msg.role === "user" ? "bg-blue-600 text-white" : "bg-slate-700 text-slate-100"}`}>
                    {msg.role === "assistant" && <div className="text-xs text-slate-400 mb-1 font-medium">AI Assistant</div>}
                    <div className="whitespace-pre-wrap">{msg.content}</div>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-slate-700 px-4 py-3 rounded-2xl text-slate-300 text-sm">
                    <div className="flex gap-1">
                      <span className="animate-bounce">●</span>
                      <span className="animate-bounce" style={{animationDelay:"0.1s"}}>●</span>
                      <span className="animate-bounce" style={{animationDelay:"0.2s"}}>●</span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>
            <form onSubmit={sendMessage} className="p-4 border-t border-slate-700 flex gap-3">
              <input value={input} onChange={e => setInput(e.target.value)}
                placeholder="Ask anything..." disabled={loading}
                className="flex-1 bg-slate-700 text-white placeholder-slate-400 px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500" />
              <button type="submit" disabled={loading || !input.trim()}
                className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-6 py-3 rounded-xl font-medium transition">
                Send
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
