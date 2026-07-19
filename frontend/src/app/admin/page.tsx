"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { authService } from "@/lib/auth";
import Link from "next/link";

interface Stats { users: { total: number; active: number }; ai_chat: { sessions: number; messages: number }; tasks: { total: number; completed: number }; }
interface User { id: string; email: string; full_name: string; role: string; department: string; is_active: boolean; }

export default function AdminPage() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [tab, setTab] = useState<"stats"|"users">("stats");

  useEffect(() => {
    if (!authService.isLoggedIn()) { router.push("/login"); return; }
    loadData();
  }, [router]);

  async function loadData() {
    try {
      const [statsRes, usersRes] = await Promise.all([api.get("/admin/stats"), api.get("/admin/users")]);
      setStats(statsRes.data);
      setUsers(usersRes.data);
    } catch { router.push("/dashboard"); }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b px-6 py-4 flex items-center gap-4">
        <Link href="/dashboard" className="text-slate-500 hover:text-slate-800 text-sm">← Dashboard</Link>
        <h1 className="font-bold text-slate-800">Admin Dashboard</h1>
      </nav>
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex gap-3 mb-6">
          {(["stats","users"] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition ${tab === t ? "bg-blue-600 text-white" : "bg-white text-slate-600 hover:bg-slate-100"}`}>
              {t}
            </button>
          ))}
        </div>

        {tab === "stats" && stats && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { title: "Users", items: [["Total", stats.users.total], ["Active", stats.users.active]], icon: "👥", color: "bg-blue-600" },
              { title: "AI Chat", items: [["Sessions", stats.ai_chat.sessions], ["Messages", stats.ai_chat.messages]], icon: "💬", color: "bg-purple-600" },
              { title: "Tasks", items: [["Total", stats.tasks.total], ["Completed", stats.tasks.completed]], icon: "✅", color: "bg-green-600" },
            ].map(card => (
              <div key={card.title} className="bg-white rounded-xl border p-6">
                <div className={`${card.color} text-white text-2xl w-12 h-12 rounded-xl flex items-center justify-center mb-4`}>{card.icon}</div>
                <h3 className="font-bold text-slate-800 mb-3">{card.title}</h3>
                {card.items.map(([label, value]) => (
                  <div key={label as string} className="flex justify-between text-sm mb-1">
                    <span className="text-slate-500">{label}</span>
                    <span className="font-semibold text-slate-800">{value}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        {tab === "users" && (
          <div className="bg-white rounded-xl border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b">
                <tr>
                  {["Name","Email","Role","Department","Status"].map(h => (
                    <th key={h} className="text-left px-4 py-3 font-medium text-slate-600">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} className="border-b hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-800">{u.full_name}</td>
                    <td className="px-4 py-3 text-slate-600">{u.email}</td>
                    <td className="px-4 py-3"><span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full capitalize">{u.role}</span></td>
                    <td className="px-4 py-3 text-slate-500">{u.department || "—"}</td>
                    <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs ${u.is_active ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{u.is_active ? "Active" : "Inactive"}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
