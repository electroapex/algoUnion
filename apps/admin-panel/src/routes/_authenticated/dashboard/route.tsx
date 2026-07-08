import {
  createFileRoute,
  Outlet,
  Link,
  useRouterState,
  useNavigate,
} from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  FileText,
  GraduationCap,
  CalendarClock,
  Briefcase,
  Users,
  Globe,
  Newspaper,
  Megaphone,
  BarChart3,
  UserCog,
  ShieldCheck,
  Bell,
  Settings,
  LogOut,
  Search,
  MessageSquare,
  Zap,
  Sun,
  Moon,
  Languages,
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  Sparkles,
  Menu,
} from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

import { useSession, type AppRole } from "@/lib/auth-hooks";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { applicationsRepository, notificationsRepository } from "@/repositories";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: AdminShell,
});

type NavItem = {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  requiresRole?: AppRole[];
};

const NAV: { section: string; items: NavItem[] }[] = [
  {
    section: "Overview",
    items: [
      { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    ],
  },
  {
    section: "Recruitment",
    items: [
      { to: "/dashboard/applications", label: "Applications", icon: FileText },
    ],
  },
  {
    section: "Content",
    items: [
      { to: "/dashboard/website", label: "Website Content", icon: Globe },
    ],
  },
  {
    section: "System",
    items: [
      {
        to: "/dashboard/users",
        label: "Users",
        icon: UserCog,
        requiresRole: ["super_admin"],
      },
      { to: "/dashboard/notifications", label: "Notifications", icon: Bell },
      { to: "/dashboard/settings", label: "Settings", icon: Settings },
    ],
  },
];

function AdminShell() {
  const { user, roles, loading } = useSession();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = useRouterState({ select: (r) => r.location.pathname });

  const { data: appStats } = useQuery({
    queryKey: ["applications-stats"],
    queryFn: () => applicationsRepository.getApplicationsStats(),
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const v = localStorage.getItem("au-sidebar-collapsed");
      if (v === "1") setCollapsed(true);
    } catch (e) {
      // LocalStorage access is blocked or not supported
    }
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem("au-sidebar-collapsed", collapsed ? "1" : "0");
    } catch (e) {
      // LocalStorage access is blocked or not supported
    }
  }, [collapsed]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-background">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Ambient Glass Background */}
      <div className="pointer-events-none fixed inset-0 -z-10 bg-background overflow-hidden">
        {/* Soft radial gradients acting as frosted backlights */}
        <div className="absolute -top-[10%] -left-[10%] h-[70vh] w-[70vw] rounded-[100%] bg-primary/10 mix-blend-normal blur-[100px] animate-pulse duration-1000" />
        <div className="absolute top-[30%] -right-[20%] h-[80vh] w-[80vw] rounded-[100%] bg-secondary/15 mix-blend-normal blur-[120px] animate-pulse duration-1000 delay-500" />
        <div className="absolute -bottom-[20%] left-[20%] h-[60vh] w-[60vw] rounded-[100%] bg-accent/20 mix-blend-normal blur-[100px] animate-pulse duration-1000 delay-1000" />
        {/* Fine grain noise overlay (optional, subtle texture) */}
        <div className="absolute inset-0 opacity-[0.015] bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSIjZmZmIiBmaWxsLW9wYWNpdHk9IjAuMDUiLz4KPHBhdGggZD0iTTAgMGgxdjFIMHptMiAwaDF2MUgyem0wIDJoMXYxaC0xem0tMiAwaDF2MUgwem0xIDFoMXYxaC0xem0yIDBoMXYxaC0xem0tMi0yaDF2MUgwek0zIDFWMGgxdjFIM3ptLTIgMmgxdjFoLTF6bTIgMGgxdjFoLTF6IiBmaWxsPSIjMDAwIiBmaWxsLW9wYWNpdHk9IjAuMSIvPjwvc3ZnPg==')] pointer-events-none" />
      </div>

      <div className="flex min-h-screen w-full">
        <Sidebar
          collapsed={collapsed}
          onToggle={() => setCollapsed(!collapsed)}
          roles={roles}
          pathname={pathname}
          mobileOpen={mobileOpen}
          onMobileClose={() => setMobileOpen(false)}
          pendingApplicationsCount={appStats?.pending || 0}
        />

        <div
          className={cn(
            "flex min-h-screen flex-1 flex-col transition-[margin] duration-300 ease-in-out",
            collapsed ? "lg:ml-[72px]" : "lg:ml-[264px]",
          )}
        >
          <TopBar user={user} onMobileOpen={() => setMobileOpen(true)} />
          <main className="flex-1 px-4 pb-10 pt-6 sm:px-6 lg:px-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}

function Sidebar({
  collapsed,
  onToggle,
  roles,
  pathname,
  mobileOpen,
  onMobileClose,
  pendingApplicationsCount,
}: {
  collapsed: boolean;
  onToggle: () => void;
  roles: AppRole[];
  pathname: string;
  mobileOpen: boolean;
  onMobileClose: () => void;
  pendingApplicationsCount: number;
}) {
  const { t } = useTranslation();
  const canSee = (item: NavItem) =>
    !item.requiresRole || item.requiresRole.some((r) => roles.includes(r));

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-foreground/40  lg:hidden"
          onClick={onMobileClose}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col glass-panel transition-all duration-300 ease-in-out !border-y-0 !border-l-0 !border-r-border/60",
          collapsed ? "w-[72px]" : "w-[264px]",
          "lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
      >
        {/* Logo */}
        <div
          className={cn(
            "flex h-16 items-center gap-3 border-b border-sidebar-border px-4",
            collapsed && "justify-center px-2",
          )}
        >
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl gradient-primary shadow-glow">
            <Sparkles className="h-4 w-4 text-primary-foreground" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="truncate font-display text-sm font-bold tracking-tight">
                Algo Union
              </div>
              <div className="truncate text-[11px] text-muted-foreground">
                Admin Console
              </div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
          {NAV.map((group) => (
            <div key={group.section}>
              {!collapsed && (
                <div className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {group.section}
                </div>
              )}
              <ul className="space-y-1">
                {group.items.filter(canSee).map((item) => {
                  const active =
                    item.to === "/dashboard"
                      ? pathname === "/dashboard"
                      : pathname === item.to ||
                        pathname.startsWith(item.to + "/");
                  const Icon = item.icon;
                  return (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        className={cn(
                          "group relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all",
                          active
                            ? "bg-primary/15 text-primary shadow-sm ring-1 ring-primary/20 backdrop-blur-md"
                            : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground hover:",
                          collapsed && "justify-center px-2",
                        )}
                        title={collapsed ? item.label : undefined}
                      >
                        {active && (
                          <span className="absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r-full bg-sidebar-primary" />
                        )}
                        <Icon className="h-4 w-4 shrink-0" />
                        {!collapsed && (
                          <>
                            <span className="flex-1 truncate">
                              {t(item.label)}
                            </span>
                            {item.to === "/dashboard/applications" &&
                              pendingApplicationsCount > 0 && (
                                <Badge
                                  variant="secondary"
                                  className="h-5 min-w-[20px] justify-center rounded-full bg-primary/15 px-1.5 text-[10px] font-semibold text-primary hover:bg-primary/15"
                                >
                                  {pendingApplicationsCount}
                                </Badge>
                              )}
                            {item.to !== "/dashboard/applications" &&
                              item.badge && (
                                <Badge
                                  variant="secondary"
                                  className="h-5 min-w-[20px] justify-center rounded-full bg-primary/15 px-1.5 text-[10px] font-semibold text-primary hover:bg-primary/15"
                                >
                                  {item.badge}
                                </Badge>
                              )}
                          </>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Collapse toggle (desktop) */}
        <div className="hidden border-t border-sidebar-border p-3 lg:block">
          <button
            onClick={onToggle}
            className={cn(
              "flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-sidebar-accent/50 hover: hover:text-sidebar-foreground transition-all",
              collapsed && "justify-center",
            )}
          >
            {collapsed ? (
              <ChevronsRight className="h-4 w-4" />
            ) : (
              <>
                <ChevronsLeft className="h-4 w-4" /> Collapse
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}

function TopBar({
  user,
  onMobileOpen,
}: {
  user: {
    email?: string;
    user_metadata?: {
      full_name?: string;
    };
  } | null;
  onMobileOpen: () => void;
}) {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { resolvedTheme, toggle } = useTheme();

  const initials = (user?.user_metadata?.full_name || user?.email || "?")
    .split(/[ @.]/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s: string) => s[0]?.toUpperCase())
    .join("");

  const { data: notificationsData } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => notificationsRepository.getNotifications(),
  });
  
  const notifications = notificationsData || [];
  const unreadCount = notifications.filter((n: any) => n.unread).length;

  const markReadMutation = useMutation({
    mutationFn: (id: string) => notificationsRepository.markRead(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["notifications"] });
    }
  });

  const markAllMutation = useMutation({
    mutationFn: () => notificationsRepository.markAllRead(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["notifications"] });
      toast.success("All notifications marked as read");
    }
  });

  const signOut = async () => {
    await qc.cancelQueries();
    qc.clear();
    
    try {
      await axios.post("/admin/api/logout");
    } catch {
      // ignore
    }
    
    localStorage.removeItem("au-admin-session");
    toast.success("Signed out");
    navigate({ to: "/auth", replace: true });
  };

  return (
    <header className="sticky top-0 z-30 border-b border-border/40 glass-panel !rounded-none !border-x-0 !border-t-0 bg-background/40">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          onClick={onMobileOpen}
          className="grid h-10 w-10 place-items-center rounded-xl border border-border/50 bg-background/40 backdrop-blur-md hover:bg-accent/50 lg:hidden transition-colors"
        >
        <Menu className="h-4 w-4" />
      </button>

        <div className="ml-auto flex items-center gap-1">

          <Popover>
            <PopoverTrigger asChild>
              <button className="relative grid h-10 w-10 place-items-center rounded-xl border border-border/50 bg-background/40 backdrop-blur-md text-muted-foreground transition-colors hover:bg-accent/50 hover:text-foreground">
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-primary" />
                )}
              </button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80 rounded-2xl p-0">
              <div className="flex items-center justify-between p-4 border-b border-border/60">
                <h4 className="font-medium text-sm">Notifications</h4>
                {unreadCount > 0 && (
                  <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={() => markAllMutation.mutate()}>
                    Mark all read
                  </Button>
                )}
              </div>
              <ScrollArea className="max-h-[300px]">
                {notifications.length === 0 ? (
                  <div className="text-sm text-muted-foreground py-8 text-center">No notifications</div>
                ) : (
                  <div className="flex flex-col">
                    {notifications.map((n: any) => (
                      <div key={n.id} className={cn("p-4 border-b border-border/60 text-sm", n.unread && "bg-muted/30")}>
                        <div className="flex justify-between items-start mb-1">
                          <span className="font-medium">{n.title}</span>
                          {n.unread && (
                            <button onClick={() => markReadMutation.mutate(n.id)} className="text-xs text-primary hover:underline">
                              Mark read
                            </button>
                          )}
                        </div>
                        <p className="text-muted-foreground text-xs">{n.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
              <div className="p-2 border-t border-border/60">
                <Button variant="ghost" className="w-full text-xs" onClick={() => navigate({ to: "/dashboard/notifications" })}>
                  View all
                </Button>
              </div>
            </PopoverContent>
          </Popover>

          <button
            onClick={toggle}
            aria-label="Toggle theme"
            className="grid h-10 w-10 place-items-center rounded-xl border border-border/50 bg-background/40 backdrop-blur-md text-muted-foreground transition-colors hover:bg-accent/50 hover:text-foreground"
          >
            {resolvedTheme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="grid h-10 w-10 place-items-center rounded-xl border border-border/50 bg-background/40 backdrop-blur-md text-muted-foreground transition-colors hover:bg-accent/50 hover:text-foreground">
                <Languages className="h-4 w-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40 rounded-xl">
              <DropdownMenuLabel className="text-xs">
                Language
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => window.i18n?.changeLanguage('en')}>English</DropdownMenuItem>
              <DropdownMenuItem onClick={() => window.i18n?.changeLanguage('fr')}>Français</DropdownMenuItem>
              <DropdownMenuItem onClick={() => window.i18n?.changeLanguage('es')}>Español</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="ml-1 flex items-center gap-2 rounded-xl border border-border/50 bg-background/40 backdrop-blur-md px-2 py-1.5 pr-3 text-sm hover:bg-accent/50 transition-colors">
                <Avatar className="h-7 w-7">
                  <AvatarFallback className="gradient-primary text-[11px] font-semibold text-primary-foreground">
                    {initials || "A"}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden max-w-[100px] truncate font-medium sm:inline">
                  {user?.user_metadata?.full_name || user?.email?.split("@")[0]}
                </span>
                <ChevronDown className="hidden h-3.5 w-3.5 text-muted-foreground sm:inline" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 rounded-xl">
              <DropdownMenuLabel>
                <div className="text-sm font-medium">
                  {user?.user_metadata?.full_name || "Admin"}
                </div>
                <div className="truncate text-xs text-muted-foreground">
                  {user?.email}
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate({ to: "/dashboard/settings" })}>Profile</DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate({ to: "/dashboard/settings" })}>Account settings</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={signOut}
                className="text-destructive focus:text-destructive"
              >
                <LogOut className="mr-2 h-4 w-4" /> Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      {/* Offline Navbar Search has moved to header */}
    </header>
  );
}

function IconButton({
  children,
  label,
  dot,
}: {
  children: React.ReactNode;
  label: string;
  dot?: boolean;
}) {
  return (
    <button
      aria-label={label}
      className="relative grid h-10 w-10 place-items-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
    >
      {children}
      {dot && (
        <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-destructive ring-2 ring-background" />
      )}
    </button>
  );
}
