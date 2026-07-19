"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { authService } from "@/lib/auth";
import Link from "next/link";

interface Task { id: string; title: string; description: string; status: string; priority: string; due_date: string; }

export default function TasksPage() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", priority: "medium" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authService.isLoggedIn()) { router.push("/login"); return; }
    loadTasks();
  }, [router]);

  async function loadTasks() {
    const res = await api.get("/tasks/");
    setTasks(res.data);
  }

  async function createTask(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/tasks/", form);
      setShowForm(false);
      setForm({ title: "", description: "", priority: "medium" });
      loadTasks();
    } finally { setLoading(false); }
  }

  async function updateStatus(id: string, status: string) {
    await api.patch(`/tasks/${id}`, { status });
    loadTasks();
  }

  async function deleteTask(id: string) {
    await api.delete(`/tasks/${id}`);
    loadTasks();
  }

  const statusColors: Record<string, string> = { todo: "bg-slate-100 text-slate-700", in_progress: "bg-blue-100 text-blue-700", done: "bg-green-100 text-green-700" };
  const priorityColors: Record<string, string> = { low: "bg-gray-100 text-gray-600", medium: "bg-yellow-100 text-yellow-700", high: "bg-red-100 text-red-700" };

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="text-slate-500 hover:text-slate-800 text-sm">← Dashboard</Link>
          <h1 className="font-bold text-slate-800">Task Manager</h1>
        </div>
        <button onClick={() => setShowForm(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition">
          + New Task
        </button>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-8">
        {showForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-6 w-full max-w-md">
              <h2 className="font-bold text-lg mb-4">Create Task</h2>
              <form onSubmit={createTask} className="space-y-4">
                <input value={form.title} onChange={e => setForm({...form, title: e.target.value})}
                  placeholder="Task title" required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})}
                  placeholder="Description (optional)" rows={3}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <select value={form.priority} onChange={e => setForm({...form, priority: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2">
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                </select>
                <div className="flex gap-3">
                  <button type="submit" disabled={loading} className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 transition">
                    {loading ? "Creating..." : "Create Task"}
                  </button>
                  <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-slate-100 text-slate-700 py-2 rounded-lg font-medium hover:bg-slate-200 transition">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="space-y-3">
          {tasks.length === 0 && (
            <div className="text-center py-16 text-slate-400">
              <div className="text-5xl mb-3">✅</div>
              <p>No tasks yet. Create your first task!</p>
            </div>
          )}
          {tasks.map(task => (
            <div key={task.id} className="bg-white rounded-xl border border-slate-200 p-5 flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${priorityColors[task.priority]}`}>{task.priority}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[task.status]}`}>{task.status.replace("_", " ")}</span>
                </div>
                <h3 className={`font-medium text-slate-800 ${task.status === "done" ? "line-through text-slate-400" : ""}`}>{task.title}</h3>
                {task.description && <p className="text-sm text-slate-500 mt-1">{task.description}</p>}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {task.status !== "done" && (
                  <button onClick={() => updateStatus(task.id, task.status === "todo" ? "in_progress" : "done")}
                    className="text-xs bg-blue-50 text-blue-600 px-3 py-1 rounded-lg hover:bg-blue-100 transition">
                    {task.status === "todo" ? "Start" : "Complete"}
                  </button>
                )}
                <button onClick={() => deleteTask(task.id)} className="text-xs bg-red-50 text-red-500 px-3 py-1 rounded-lg hover:bg-red-100 transition">
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
