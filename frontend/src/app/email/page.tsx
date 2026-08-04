"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { authService } from "@/lib/auth";
import Link from "next/link";

export default function EmailPage() {
  const router = useRouter();
  const [form, setForm] = useState({ subject: "", bullet_points: "", tone: "professional", recipient: "" });
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!authService.isLoggedIn()) { router.push("/login"); return; }
  }, [router]);

  async function generate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setEmail("");
    try {
      const res = await api.post("/reports/generate-email", form);
      setEmail(res.data.email);
    } finally { setLoading(false); }
  }

  function copy() {
    navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b px-6 py-4 flex items-center gap-4">
        <Link href="/dashboard" className="text-slate-500 hover:text-slate-800 text-sm">← Dashboard</Link>
        <h1 className="font-bold text-slate-800">AI Email Generator</h1>
      </nav>
      <div className="max-w-5xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border p-6">
          <h2 className="font-semibold text-slate-800 mb-4">Email Details</h2>
          <form onSubmit={generate} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">Subject</label>
              <input value={form.subject} onChange={e => setForm({...form, subject: e.target.value})}
                placeholder="e.g. Project Update - Q3 Review" required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">To (optional)</label>
              <input value={form.recipient} onChange={e => setForm({...form, recipient: e.target.value})}
                placeholder="Manager / Team / Client"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">Tone</label>
              <select value={form.tone} onChange={e => setForm({...form, tone: e.target.value})}
                className="w-full border border-gray-300 rounded-lg px-3 py-2">
                <option value="professional">Professional</option>
                <option value="friendly">Friendly</option>
                <option value="formal">Formal</option>
                <option value="concise">Concise</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">Key Points (one per line)</label>
              <textarea value={form.bullet_points} onChange={e => setForm({...form, bullet_points: e.target.value})}
                placeholder={"- Completed Q3 milestone\n- Need approval for budget\n- Meeting scheduled for Friday"} required rows={6}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition">
              {loading ? "Generating Email..." : "✉️ Generate Email"}
            </button>
          </form>
        </div>

        <div className="bg-white rounded-xl border p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-800">Generated Email</h2>
            {email && (
              <button onClick={copy} className="text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1 rounded-lg transition">
                {copied ? "✅ Copied!" : "📋 Copy"}
              </button>
            )}
          </div>
          {email ? (
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
              <pre className="whitespace-pre-wrap text-sm text-slate-700 font-sans">{email}</pre>
            </div>
          ) : (
            <div className="text-center py-16 text-slate-400">
              <div className="text-5xl mb-3">✉️</div>
              <p>Fill in the details and generate your email</p>
              <p className="text-sm mt-1">AI will write a complete professional email</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
