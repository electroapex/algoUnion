import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: () => {
    if (typeof window === "undefined") return { user: null };
    
    const data = localStorage.getItem("au-admin-session");
    if (!data) throw redirect({ to: "/auth" });
    
    try {
      const session = JSON.parse(data);
      if (!session || !session.user) {
        throw redirect({ to: "/auth" });
      }
      return { user: session.user };
    } catch {
      throw redirect({ to: "/auth" });
    }
  },
  component: () => <Outlet />,
});
