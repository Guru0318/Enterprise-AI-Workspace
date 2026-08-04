"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { authService } from "@/lib/auth";
import Link from "next/link";

export default function ReportsPage() {
  const router = useRouter();
  const [form, setForm] = useState({ report_type: "weekly", context: "" });
  const [report, setReport] = useState("");
  const [stats, setStats] = useState<{total:number;completed:number;pending:number} | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authService.isLoggedIn()) { router.push("/login"); return; }
  }, [router]);

  async function generate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setReport("");
    try {
      const res = await api.post("/reports/generate-report", form);
      setReport(res.data.report);
      setStats(res.data.stats);
    } finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b px-6 py-4 flex items-center gap-4">
        <Link href="/dashboard" className="text-slate-500 hover:text-slate-800 text-sm">← Dashboard</Link>
        <h1 className="font-bold text-slate-800">AI Report Generator</h1>
      </nav>
      <div className="max-w-5xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white rounded-xl border p-6">
            <h2 className="font-semibold text-slate-800 mb-4">Generate Report</h2>
            <form onSubmit={generate} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-700 mb-1 block">Report Type</label>
                <select value={form.report_type} onChange={e => setForm({...form, report_type: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2">
                  <option value="weekly">Weekly Report</option>
                  <option value="monthly">Monthly Report</option>
                  <option value="project">Project Report</option>
                  <option value="performance">Performance Review</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 mb-1 block">Additional Context (optional)</label>
                <textarea value={form.context} onChange={e => setForm({...form, context: e.target.value})}
                  placeholder="Any specific achievements or notes to include..." rows={4}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <button type="submit" disabled={loading}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition">
                {loading ? "Generating..." : "📊 Generate Report"}
              </button>
            </form>
          </div>

          {stats && (
            <div className="bg-white rounded-xl border p-5">
              <h3 className="font-semibold text-slate-700 mb-3">Your Stats</h3>
              {[["Total Tasks", stats.total], ["Completed", stats.completed], ["Pending", stats.pending]].map(([label, val]) => (
                <div key={label as string} className="flex justify-between text-sm mb-2">
                  <span className="text-slate-500">{label}</span>
                  <span className="font-semibold text-slate-800">{val}</span>
                </div>
              ))}
              <div className="mt-3 bg-slate-100 rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full" style={{width: `${stats.total > 0 ? Math.round(stats.completed/stats.total*100) : 0}%`}} />
              </div>
              <p className="text-xs text-slate-500 mt-1">{stats.total > 0 ? Math.round(stats.completed/stats.total*100) : 0}% completion</p>
            </div>
          )}
        </div>

        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl border p-6 min-h-96">
            {report ? (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold text-slate-800">Generated Report</h2>
                  <button onClick={() => navigator.clipboard.writeText(report)}
                    className="text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1 rounded-lg transition">
                    📋 Copy
                  </button>
                </div>
                <div className="prose prose-sm max-w-none">
                  <pre className="whitespace-pre-wrap text-sm text-slate-700 font-sans leading-relaxed">{report}</pre>
                </div>
              </div>
            ) : (
              <div className="text-center py-20 text-slate-400">
                <div className="text-5xl mb-3">📊</div>
                <p>Select report type and generate</p>
                <p className="text-sm mt-1">AI creates professional reports from your activity data</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
