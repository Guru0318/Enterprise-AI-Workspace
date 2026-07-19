"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authService, User } from "@/lib/auth";
import Link from "next/link";

const features = [
  { title: "AI Chat", description: "Ask anything — get instant AI answers powered by Gemini", icon: "💬", color: "bg-blue-600", href: "/chat", badge: "Live ✅" },
  { title: "Task Manager", description: "Create and track tasks with priority and status", icon: "✅", color: "bg-yellow-600", href: "/tasks", badge: "Live ✅" },
  { title: "Admin Dashboard", description: "User management, analytics, and platform stats", icon: "🛡️", color: "bg-indigo-600", href: "/admin", badge: "Live ✅" },
  { title: "Document Search", description: "Search across all company documents using natural language", icon: "🔍", color: "bg-green-600", href: "#", badge: "Coming Soon" },
  { title: "Meeting Summarizer", description: "Upload meeting recordings and get instant summaries", icon: "🎙️", color: "bg-purple-600", href: "#", badge: "Coming Soon" },
  { title: "Email Generator", description: "Draft professional emails from bullet points in seconds", icon: "✉️", color: "bg-red-600", href: "#", badge: "Coming Soon" },
];

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authService.isLoggedIn()) { router.push("/login"); return; }
    authService.getMe().then(setUser).catch(() => router.push("/login")).finally(() => setLoading(false));
  }, [router]);

  if (loading) return <div className="min-h-screen bg-slate-50 flex items-center justify-center"><div className="text-slate-500">Loading...</div></div>;

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white text-sm font-bold">AI</span>
          </div>
          <span className="font-semibold text-slate-800">Enterprise AI Workspace</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-500">{user?.email}</span>
          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-medium capitalize">{user?.role}</span>
          <button onClick={() => authService.logout()} className="text-sm text-slate-500 hover:text-red-600 transition">Sign out</button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-800">Welcome back, {user?.full_name?.split(" ")[0]} 👋</h1>
          <p className="text-slate-500 mt-1">{user?.department ? `${user.department} Department` : "Your AI-powered workspace"}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => (
            <Link key={feature.title} href={feature.href}
              className="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-md transition group block">
              <div className="flex items-start justify-between mb-4">
                <div className={`${feature.color} text-white text-2xl w-12 h-12 rounded-xl flex items-center justify-center`}>
                  {feature.icon}
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${feature.badge.includes("✅") ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-400"}`}>
                  {feature.badge}
                </span>
              </div>
              <h3 className="font-semibold text-slate-800 mb-2 group-hover:text-blue-600 transition">{feature.title}</h3>
              <p className="text-sm text-slate-500">{feature.description}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
