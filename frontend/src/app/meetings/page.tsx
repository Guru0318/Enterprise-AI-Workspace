"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { authService } from "@/lib/auth";
import Link from "next/link";

interface Meeting { id: string; title: string; summary: string; created_at: string; }
interface MeetingDetail extends Meeting { action_items: string; key_decisions: string; transcript: string; }

export default function MeetingsPage() {
  const router = useRouter();
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [selected, setSelected] = useState<MeetingDetail | null>(null);
  const [form, setForm] = useState({ title: "", transcript: "" });
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    if (!authService.isLoggedIn()) { router.push("/login"); return; }
    loadMeetings();
  }, [router]);

  async function loadMeetings() {
    const res = await api.get("/meetings/");
    setMeetings(res.data);
  }

  async function summarize(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post("/meetings/summarize", form);
      setSelected(res.data);
      setShowForm(false);
      setForm({ title: "", transcript: "" });
      loadMeetings();
    } finally { setLoading(false); }
  }

  async function loadMeeting(id: string) {
    const res = await api.get(`/meetings/${id}`);
    setSelected(res.data);
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="text-slate-500 hover:text-slate-800 text-sm">← Dashboard</Link>
          <h1 className="font-bold text-slate-800">Meeting Summarizer</h1>
        </div>
        <button onClick={() => setShowForm(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition">
          + New Meeting
        </button>
      </nav>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="font-bold text-lg mb-4">Summarize Meeting</h2>
            <form onSubmit={summarize} className="space-y-4">
              <input value={form.title} onChange={e => setForm({...form, title: e.target.value})}
                placeholder="Meeting title" required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              <textarea value={form.transcript} onChange={e => setForm({...form, transcript: e.target.value})}
                placeholder="Paste your meeting transcript here..." required rows={10}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
              <div className="flex gap-3">
                <button type="submit" disabled={loading}
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition">
                  {loading ? "Summarizing with AI..." : "Generate Summary"}
                </button>
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 bg-slate-100 text-slate-700 py-2 rounded-lg font-medium hover:bg-slate-200 transition">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <h2 className="font-semibold text-slate-700 mb-3">Past Meetings</h2>
          {meetings.length === 0 && <div className="text-center py-8 text-slate-400"><div className="text-4xl mb-2">🎙️</div><p className="text-sm">No meetings yet</p></div>}
          <div className="space-y-2">
            {meetings.map(m => (
              <button key={m.id} onClick={() => loadMeeting(m.id)}
                className={`w-full text-left p-4 rounded-xl border transition ${selected?.id === m.id ? "border-blue-500 bg-blue-50" : "bg-white hover:border-blue-300"}`}>
                <p className="font-medium text-slate-800 text-sm">{m.title}</p>
                <p className="text-xs text-slate-400 mt-1">{new Date(m.created_at).toLocaleDateString()}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2">
          {selected ? (
            <div className="bg-white rounded-xl border p-6 space-y-5">
              <h2 className="font-bold text-xl text-slate-800">{selected.title}</h2>
              {selected.summary && (
                <div className="bg-blue-50 rounded-xl p-4">
                  <p className="text-xs font-semibold text-blue-600 uppercase mb-2">Summary</p>
                  <p className="text-slate-700 text-sm whitespace-pre-wrap">{selected.summary}</p>
                </div>
              )}
              {selected.action_items && (
                <div className="bg-yellow-50 rounded-xl p-4">
                  <p className="text-xs font-semibold text-yellow-600 uppercase mb-2">Action Items</p>
                  <p className="text-slate-700 text-sm whitespace-pre-wrap">{selected.action_items}</p>
                </div>
              )}
              {selected.key_decisions && (
                <div className="bg-green-50 rounded-xl p-4">
                  <p className="text-xs font-semibold text-green-600 uppercase mb-2">Key Decisions</p>
                  <p className="text-slate-700 text-sm whitespace-pre-wrap">{selected.key_decisions}</p>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-xl border p-12 text-center text-slate-400">
              <div className="text-5xl mb-3">🎙️</div>
              <p>Select a meeting or create a new one</p>
              <p className="text-sm mt-1">AI will generate summary, action items, and key decisions</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
