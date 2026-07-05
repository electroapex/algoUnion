import { useEffect } from "react";
import { useAuthStore, type AppRole } from "./auth-store";

export type { AppRole };

export interface SessionState {
  user: any; // User type is typed as any or imported if needed, but since we had User | null, let's import it
  roles: AppRole[];
  loading: boolean;
}

import type { User } from "./auth-store";
export interface TypedSessionState {
  user: User | null;
  roles: AppRole[];
  loading: boolean;
}

export function useSession(): TypedSessionState {
  const user = useAuthStore((state) => state.user);
  const roles = useAuthStore((state) => state.roles);
  const loading = useAuthStore((state) => state.loading);
  const initialize = useAuthStore((state) => state.initialize);

  useEffect(() => {
    const cleanup = initialize();
    return cleanup;
  }, [initialize]);

  return { user, roles, loading };
}

export function hasRole(roles: AppRole[], role: AppRole) {
  return roles.includes(role);
}
