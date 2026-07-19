/**
 * Auth utilities — token storage and user session management.
 */
import { api } from "./api";

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: "admin" | "manager" | "employee";
  department: string | null;
  is_active: boolean;
  is_verified: boolean;
  avatar_url: string | null;
  created_at: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  full_name: string;
  password: string;
  department?: string;
}

export const authService = {
  async login(data: LoginData): Promise<User> {
    const res = await api.post("/auth/login", data);
    localStorage.setItem("access_token", res.data.access_token);
    localStorage.setItem("refresh_token", res.data.refresh_token);
    return res.data.user;
  },

  async register(data: RegisterData): Promise<{ message: string }> {
    const res = await api.post("/auth/register", data);
    return res.data;
  },

  async getMe(): Promise<User> {
    const res = await api.get("/auth/me");
    return res.data;
  },

  logout() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    window.location.href = "/login";
  },

  isLoggedIn(): boolean {
    return !!localStorage.getItem("access_token");
  },
};
