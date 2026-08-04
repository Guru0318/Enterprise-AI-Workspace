"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { authService } from "@/lib/auth";
import Link from "next/link";

interface Doc { id: string; title: string; filename: string; file_type: string; created_at: string; }

export default function DocumentsPage() {
  const router = useRouter();
  const [docs, setDocs] = useState<Doc[]>([]);
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState<{id:string;title:string}[]>([]);
  const [searching, setSearching] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    if (!authService.isLoggedIn()) { router.push("/login"); return; }
    loadDocs();
  }, [router]);

  async function loadDocs() {
    const res = await api.get("/documents/");
    setDocs(res.data);
  }

  async function uploadDoc(e: React.FormEvent) {
    e.preventDefault();
    if (!file || !title) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append("title", title);
      form.append("file", file);
      await api.post("/documents/upload", form, { headers: { "Content-Type": "multipart/form-data" } });
      setTitle(""); setFile(null);
      loadDocs();
    } finally { setUploading(false); }
  }

  async function search(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    setAnswer("");
    try {
      const res = await api.post("/documents/search", { query });
      setAnswer(res.data.answer);
      setSources(res.data.sources);
    } finally { setSearching(false); }
  }

  async function deleteDoc(id: string) {
    await api.delete(`/documents/${id}`);
    loadDocs();
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b px-6 py-4 flex items-center gap-4">
        <Link href="/dashboard" className="text-slate-500 hover:text-slate-800 text-sm">← Dashboard</Link>
        <h1 className="font-bold text-slate-800">Document Search (RAG)</h1>
      </nav>
      <div className="max-w-5xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload + List */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white rounded-xl border p-5">
            <h2 className="font-semibold text-slate-800 mb-4">Upload Document</h2>
            <form onSubmit={uploadDoc} className="space-y-3">
              <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Document title" required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              <input type="file" accept=".txt,.pdf" onChange={e => setFile(e.target.files?.[0] || null)}
                className="w-full text-sm text-slate-600" />
              <button type="submit" disabled={uploading || !file}
                className="w-full bg-blue-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition">
                {uploading ? "Uploading..." : "Upload"}
              </button>
            </form>
          </div>
          <div className="bg-white rounded-xl border p-5">
            <h2 className="font-semibold text-slate-800 mb-3">Documents ({docs.length})</h2>
            {docs.length === 0 && <p className="text-sm text-slate-400">No documents yet</p>}
            <div className="space-y-2">
              {docs.map(d => (
                <div key={d.id} className="flex items-center justify-between p-2 bg-slate-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-slate-700">{d.title}</p>
                    <p className="text-xs text-slate-400">{d.filename}</p>
                  </div>
                  <button onClick={() => deleteDoc(d.id)} className="text-xs text-red-400 hover:text-red-600">✕</button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl border p-6">
            <h2 className="font-semibold text-slate-800 mb-4">AI Document Search</h2>
            <form onSubmit={search} className="flex gap-3 mb-6">
              <input value={query} onChange={e => setQuery(e.target.value)}
                placeholder="Ask anything about your documents..." required
                className="flex-1 border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              <button type="submit" disabled={searching}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition">
                {searching ? "Searching..." : "Search"}
              </button>
            </form>
            {answer && (
              <div className="space-y-4">
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-5">
                  <p className="text-sm font-medium text-blue-700 mb-2">AI Answer</p>
                  <p className="text-slate-700 whitespace-pre-wrap">{answer}</p>
                </div>
                {sources.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-slate-500 mb-2">Sources</p>
                    <div className="flex gap-2 flex-wrap">
                      {sources.map(s => (
                        <span key={s.id} className="text-xs bg-slate-100 text-slate-600 px-3 py-1 rounded-full">{s.title}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
            {!answer && (
              <div className="text-center py-12 text-slate-400">
                <div className="text-4xl mb-3">🔍</div>
                <p>Upload documents and ask questions in natural language</p>
                <p className="text-sm mt-1">e.g. "What is the refund policy?" or "Summarize the HR guidelines"</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
