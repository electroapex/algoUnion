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
      { to: "/dashboard/analytics", label: "Analytics", icon: BarChart3 },
    ],
  },
  {
    section: "Recruitment",
    items: [
      { to: "/dashboard/applications", label: "Applications", icon: FileText },
      { to: "/dashboard/students", label: "Students", icon: GraduationCap },
      { to: "/dashboard/interviews", label: "Interviews", icon: CalendarClock },
      { to: "/dashboard/programs", label: "Internship Programs", icon: Briefcase },
      { to: "/dashboard/recruiters", label: "Recruiters", icon: Users },
    ],
  },
  {
    section: "Content",
    items: [
      { to: "/dashboard/website", label: "Website Content", icon: Globe },
      { to: "/dashboard/blog", label: "Blog / News", icon: Newspaper },
      { to: "/dashboard/announcements", label: "Announcements", icon: Megaphone },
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
      {
        to: "/dashboard/roles",
        label: "Roles & Permissions",
        icon: ShieldCheck,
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
      {/* Ambient */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute -top-40 -left-40 h-[500px] w-[500px] rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute top-1/3 -right-40 h-[500px] w-[500px] rounded-full bg-secondary/10 blur-3xl" />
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
          className="fixed inset-0 z-40 bg-foreground/40 backdrop-blur-sm lg:hidden"
          onClick={onMobileClose}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-all duration-300 ease-in-out",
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
                            ? "bg-sidebar-primary/10 text-sidebar-primary shadow-sm"
                            : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground",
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
              "flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground",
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
    <header className="sticky top-0 z-30 border-b border-border/60 bg-background/70 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          onClick={onMobileOpen}
          className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-card hover:bg-accent lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>

        {/* Search */}
        <div className="relative hidden max-w-md flex-1 md:flex">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search applications, students, interviews..."
            className="h-10 rounded-xl border-border bg-muted/40 pl-10 pr-14 text-sm"
          />
          <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 items-center gap-1 rounded-md border border-border bg-background px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground lg:flex">
            ⌘K
          </kbd>
        </div>

        <div className="ml-auto flex items-center gap-1">
          <IconButton label="Quick actions">
            <Zap className="h-4 w-4" />
          </IconButton>
          
          <Popover>
            <PopoverTrigger asChild>
              <button className="relative grid h-10 w-10 place-items-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">
                <MessageSquare className="h-4 w-4" />
              </button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80 rounded-2xl p-4">
              <h4 className="font-medium text-sm mb-2">Messages</h4>
              <div className="text-sm text-muted-foreground py-4 text-center">No new messages</div>
            </PopoverContent>
          </Popover>

          <Popover>
            <PopoverTrigger asChild>
              <button className="relative grid h-10 w-10 place-items-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">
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
            className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            {resolvedTheme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">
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
              <button className="ml-1 flex items-center gap-2 rounded-xl border border-border bg-card px-2 py-1.5 pr-3 text-sm hover:bg-accent">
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
