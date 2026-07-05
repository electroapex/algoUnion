import { create } from "zustand";

export type AppRole =
  | "super_admin"
  | "admin"
  | "hr_manager"
  | "recruiter"
  | "interviewer"
  | "content_manager";

export interface User {
  id: string;
  email?: string;
  role?: string;
  aud?: string;
  app_metadata?: any;
  user_metadata?: any;
  created_at?: string;
  name?: string;
}

interface AuthState {
  user: User | null;
  roles: AppRole[];
  loading: boolean;
  setUser: (user: User | null) => void;
  setRoles: (roles: AppRole[]) => void;
  setLoading: (loading: boolean) => void;
  initialize: () => () => void;
}

const STORAGE_KEY = "au-admin-session";

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  roles: [],
  loading: true,
  setUser: (user) => set({ user }),
  setRoles: (roles) => set({ roles }),
  setLoading: (loading) => set({ loading }),
  initialize: () => {
    let mounted = true;

    // Fetch current session from local storage for now (mock API sync)
    if (typeof window !== "undefined") {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        try {
          const session = JSON.parse(data);
          const user = session?.user ?? null;
          if (mounted) {
            set({ user, loading: false });
            if (user) {
              const role = user.app_metadata?.role || "super_admin";
              set({ roles: [role as AppRole] });
            }
          }
        } catch {
          if (mounted) set({ loading: false });
        }
      } else {
        if (mounted) set({ loading: false });
      }
    }

    return () => {
      mounted = false;
    };
  }
}));
