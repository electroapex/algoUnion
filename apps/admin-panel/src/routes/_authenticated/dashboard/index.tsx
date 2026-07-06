import { createFileRoute, Link } from "@tanstack/react-router";
import {
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  CalendarClock,
  Award,
  Briefcase,
  Eye,
  ArrowUpRight,
  ArrowDownRight,
  Download,
  Filter,
} from "lucide-react";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { toast } from "sonner";
import { useState } from "react";
import { DateRange } from "react-day-picker";
import { DateTimeRangePicker } from "@/components/ui/date-time-range-picker";
import { WidgetMenu } from "@/components/admin/dashboard/WidgetMenu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "@/lib/auth-hooks";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { analyticsRepository } from "@/repositories";

export const Route = createFileRoute("/_authenticated/dashboard/")({
  component: DashboardHome,
});

const PIE_COLORS = [
  "hsl(217 91% 60%)",
  "hsl(262 83% 62%)",
  "hsl(190 92% 50%)",
  "hsl(160 84% 44%)",
  "hsl(38 92% 55%)",
];

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  "Total Applications": FileText,
  Pending: Clock,
  Approved: CheckCircle2,
  Rejected: XCircle,
  "Interviews Scheduled": CalendarClock,
  "Interns Selected": Award,
  "Active Programs": Briefcase,
  "Website Visitors": Eye,
};

function DashboardHome() {
  const { user, roles } = useSession();
  const displayName = user?.user_metadata?.full_name || user?.email?.split("@")[0] || "Admin";
  const primaryRole = roles[0]?.replace("_", " ") ?? "Admin";

  const [timeframe, setTimeframe] = useState("monthly");
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [isProgramDialogOpen, setIsProgramDialogOpen] = useState(false);

  const { data: dashboard, isLoading, refetch } = useQuery({
    queryKey: ["dashboard-summary", timeframe, dateRange],
    queryFn: () => analyticsRepository.getDashboardSummary({ 
      timeframe,
      ...(timeframe === "custom" && dateRange?.from ? { start_date: dateRange.from.toISOString() } : {}),
      ...(timeframe === "custom" && dateRange?.to ? { end_date: dateRange.to.toISOString() } : {})
    }),
    refetchInterval: 10000, // 10s live polling
  });

  const exportDashboardPDF = async () => {
    const dashboardElement = document.getElementById("dashboard-content");
    if (!dashboardElement) return;
    toast.info("Generating PDF report...");
    try {
      const canvas = await html2canvas(dashboardElement, { scale: 1.5, backgroundColor: null });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save("dashboard_report.pdf");
      toast.success("Dashboard report downloaded");
    } catch (e) {
      console.error("PDF generation failed:", e);
      toast.error("Failed to generate PDF report");
    }
  };

  return (
    <div className="mx-auto max-w-[1400px] space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
            <span className="capitalize">{primaryRole}</span>
            <span>·</span>
            <span>
              {new Date().toLocaleDateString(undefined, {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </span>
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Welcome back, {displayName}
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Here's what's happening across Algo Union today.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={timeframe} onValueChange={setTimeframe}>
            <SelectTrigger className="h-10 rounded-xl w-[130px] border-border/60 bg-muted/20">
              <Filter className="mr-2 h-4 w-4 text-muted-foreground" />
              <SelectValue placeholder="Timeframe" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="daily">Today</SelectItem>
              <SelectItem value="weekly">This Week</SelectItem>
              <SelectItem value="monthly">This Month</SelectItem>
              <SelectItem value="yearly">This Year</SelectItem>
              <SelectItem value="custom">Custom</SelectItem>
            </SelectContent>
          </Select>
          {timeframe === "custom" && (
            <DateTimeRangePicker date={dateRange} setDate={setDateRange} />
          )}
          <Button variant="outline" className="h-10 rounded-xl border-border/60" onClick={exportDashboardPDF}>
            <Download className="mr-2 h-4 w-4" /> Export PDF
          </Button>
          
          <Dialog open={isProgramDialogOpen} onOpenChange={setIsProgramDialogOpen}>
            <DialogTrigger asChild>
              <Button className="h-10 rounded-xl gradient-primary text-primary-foreground shadow-glow hover:opacity-95">
                New Program
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Create New Program</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label className="text-right">Name</Label>
                  <Input placeholder="E.g. Summer AI Fellowship" className="col-span-3" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label className="text-right">Domain</Label>
                  <Input placeholder="E.g. Artificial Intelligence" className="col-span-3" />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={() => {
                  toast.success("Program created successfully");
                  setIsProgramDialogOpen(false);
                  refetch();
                }}>Save Program</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      
      <div id="dashboard-content" className="space-y-6">

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {isLoading
          ? Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="glass-panel h-32 animate-pulse rounded-2xl bg-muted/20"
              />
            ))
          : dashboard?.stats.map((s) => (
              <StatCard
                key={s.label}
                {...s}
                icon={ICON_MAP[s.label] || FileText}
              />
            ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ChartCard
          id="chart-trend"
          title="Application trend"
          subtitle={`Showing ${timeframe} trend`}
          className="lg:col-span-2"
          data={dashboard?.trend}
        >
          {isLoading ? (
            <div className="h-[280px] w-full animate-pulse rounded-xl bg-muted/20" />
          ) : (dashboard?.trend || []).length === 0 ? (
            <div className="flex h-[280px] items-center justify-center text-xs text-muted-foreground">
              No trend data available
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart
                data={dashboard?.trend}
                margin={{ top: 5, right: 12, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="gApps" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor="hsl(217 91% 60%)"
                      stopOpacity={0.35}
                    />
                    <stop
                      offset="100%"
                      stopColor="hsl(217 91% 60%)"
                      stopOpacity={0}
                    />
                  </linearGradient>
                  <linearGradient id="gInts" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor="hsl(262 83% 62%)"
                      stopOpacity={0.3}
                    />
                    <stop
                      offset="100%"
                      stopColor="hsl(262 83% 62%)"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="hsl(var(--border))"
                  vertical={false}
                />
                <XAxis
                  dataKey="day"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<ChartTooltip />} />
                <Area
                  type="monotone"
                  dataKey="applications"
                  stroke="hsl(217 91% 60%)"
                  strokeWidth={2}
                  fill="url(#gApps)"
                />
                <Area
                  type="monotone"
                  dataKey="interviews"
                  stroke="hsl(262 83% 62%)"
                  strokeWidth={2}
                  fill="url(#gInts)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard 
          id="chart-skills"
          title="Skills distribution" 
          subtitle="Top requested"
          data={dashboard?.skills}
        >
          {isLoading ? (
            <div className="h-[280px] w-full animate-pulse rounded-xl bg-muted/20" />
          ) : (dashboard?.skills || []).length === 0 ? (
            <div className="flex h-[280px] items-center justify-center text-xs text-muted-foreground">
              No skills data available
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={dashboard?.skills}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={95}
                  paddingAngle={3}
                  stroke="none"
                >
                  {dashboard?.skills.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      {/* Row 2: monthly + cities + education */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ChartCard id="chart-monthly" title="Monthly applications" subtitle="This year" data={dashboard?.monthly}>
          {isLoading ? (
            <div className="h-[240px] w-full animate-pulse rounded-xl bg-muted/20" />
          ) : (dashboard?.monthly || []).length === 0 ? (
            <div className="flex h-[240px] items-center justify-center text-xs text-muted-foreground">
              No applications trend available
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <LineChart
                data={dashboard?.monthly}
                margin={{ top: 5, right: 12, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="hsl(var(--border))"
                  vertical={false}
                />
                <XAxis
                  dataKey="month"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<ChartTooltip />} />
                <Line
                  type="monotone"
                  dataKey="apps"
                  stroke="hsl(190 92% 50%)"
                  strokeWidth={2.5}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard id="chart-cities" title="City-wise applicants" subtitle="Top cities" data={dashboard?.cities}>
          {isLoading ? (
            <div className="h-[240px] w-full animate-pulse rounded-xl bg-muted/20" />
          ) : (dashboard?.cities || []).length === 0 ? (
            <div className="flex h-[240px] items-center justify-center text-xs text-muted-foreground">
              No geographical data available
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart
                data={dashboard?.cities}
                margin={{ top: 5, right: 12, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="hsl(var(--border))"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<ChartTooltip />} />
                <Bar
                  dataKey="value"
                  radius={[8, 8, 0, 0]}
                  fill="hsl(217 91% 60%)"
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard id="chart-education" title="Education breakdown" subtitle="By degree" data={dashboard?.education}>
          {isLoading ? (
            <div className="h-[240px] w-full animate-pulse rounded-xl bg-muted/20" />
          ) : (dashboard?.education || []).length === 0 ? (
            <div className="flex h-[240px] items-center justify-center text-xs text-muted-foreground">
              No education breakdown available
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={dashboard?.education}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={95}
                  paddingAngle={2}
                  stroke="none"
                >
                  {dashboard?.education.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      {/* Row 3: activity + recent apps */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div id="widget-activity" className="glass-panel rounded-2xl p-5 lg:col-span-1">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-semibold">
                Recent activity
              </h3>
              <p className="text-xs text-muted-foreground">Latest events</p>
            </div>
            <WidgetMenu title="Recent Activity" containerId="widget-activity" data={dashboard?.activity} />
          </div>
          <ol className="relative space-y-4 border-l border-border/70 pl-5">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-10 animate-pulse rounded-xl bg-muted/20"
                />
              ))
            ) : (dashboard?.activity || []).length === 0 ? (
              <div className="py-12 text-center text-xs text-muted-foreground">
                No recent activity.
              </div>
            ) : (
              dashboard?.activity.map((a, i) => (
                <li key={i} className="relative">
                  <span
                    className={cn(
                      "absolute -left-[26px] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-background",
                      a.tone === "primary" && "bg-primary",
                      a.tone === "success" && "bg-[oklch(0.68_0.17_155)]",
                      a.tone === "accent" && "bg-[oklch(0.7_0.15_200)]",
                      a.tone === "secondary" && "bg-secondary",
                      a.tone === "warning" && "bg-[oklch(0.78_0.16_75)]",
                    )}
                  />
                  <p className="text-sm leading-snug">
                    <span className="font-medium">{a.who}</span>{" "}
                    <span className="text-muted-foreground">{a.what}</span>
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {a.time}
                  </p>
                </li>
              ))
            )}
          </ol>
        </div>

        <div id="widget-recent-apps" className="glass-panel rounded-2xl p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-semibold">
                Recent applications
              </h3>
              <p className="text-xs text-muted-foreground">
                Latest submissions
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link to="/dashboard/applications">
                <Button variant="outline" size="sm" className="h-8 rounded-lg">
                  View all
                </Button>
              </Link>
              <WidgetMenu title="Recent Applications" containerId="widget-recent-apps" data={dashboard?.recentApplications} />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/60 text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                  <th className="pb-3 pr-4 font-medium">Applicant</th>
                  <th className="pb-3 pr-4 font-medium">Domain</th>
                  <th className="hidden pb-3 pr-4 font-medium md:table-cell">
                    City
                  </th>
                  <th className="pb-3 pr-4 font-medium">Status</th>
                  <th className="hidden pb-3 pr-4 font-medium md:table-cell">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {isLoading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={5} className="py-4">
                        <div className="h-8 rounded bg-muted/20" />
                      </td>
                    </tr>
                  ))
                ) : (dashboard?.recentApplications || []).length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-12 text-center text-xs text-muted-foreground"
                    >
                      No recent applications.
                    </td>
                  </tr>
                ) : (
                  dashboard?.recentApplications.map((r) => (
                    <tr
                      key={r.email}
                      className="group transition-colors hover:bg-accent/40"
                    >
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="gradient-primary text-[10px] font-semibold text-primary-foreground">
                              {r.name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <div className="truncate font-medium">{r.name}</div>
                            <div className="truncate text-[11px] text-muted-foreground">
                              {r.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-muted-foreground">
                        {r.domain}
                      </td>
                      <td className="hidden py-3 pr-4 text-muted-foreground md:table-cell">
                        {r.city}
                      </td>
                      <td className="py-3 pr-4">
                        <StatusBadge status={r.status} />
                      </td>
                      <td className="hidden py-3 pr-4 text-muted-foreground md:table-cell">
                        {r.date}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  delta,
  up,
  icon: Icon,
  tint,
}: {
  label: string;
  value: string;
  delta: number;
  up: boolean;
  icon: React.ComponentType<{ className?: string }>;
  tint: "primary" | "secondary" | "accent" | "success" | "warning" | "error";
}) {
  const tintBg = {
    primary: "bg-primary/10 text-primary",
    secondary: "bg-secondary/10 text-secondary",
    accent:
      "bg-[oklch(0.7_0.15_200)]/10 text-[oklch(0.55_0.15_200)] dark:text-[oklch(0.78_0.15_200)]",
    success:
      "bg-[oklch(0.68_0.17_155)]/10 text-[oklch(0.5_0.17_155)] dark:text-[oklch(0.78_0.17_155)]",
    warning:
      "bg-[oklch(0.78_0.16_75)]/10 text-[oklch(0.55_0.16_75)] dark:text-[oklch(0.82_0.16_75)]",
    error: "bg-destructive/10 text-destructive",
  }[tint];

  return (
    <div className="glass-panel group relative overflow-hidden rounded-2xl p-5 transition-all hover:-translate-y-0.5 hover:shadow-lg">
      <div className="flex items-start justify-between">
        <div
          className={cn("grid h-10 w-10 place-items-center rounded-xl", tintBg)}
        >
          <Icon className="h-4.5 w-4.5" />
        </div>
        <div
          className={cn(
            "flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-medium",
            up
              ? "bg-[oklch(0.68_0.17_155)]/10 text-[oklch(0.5_0.17_155)] dark:text-[oklch(0.78_0.17_155)]"
              : "bg-destructive/10 text-destructive",
          )}
        >
          {up ? (
            <ArrowUpRight className="h-3 w-3" />
          ) : (
            <ArrowDownRight className="h-3 w-3" />
          )}
          {delta}%
        </div>
      </div>
      <div className="mt-4">
        <div className="font-display text-2xl font-semibold tracking-tight">
          {value}
        </div>
        <div className="mt-1 text-xs text-muted-foreground">{label}</div>
      </div>
      <div className="pointer-events-none absolute -bottom-8 -right-8 h-24 w-24 rounded-full bg-primary/5 blur-2xl transition-opacity group-hover:opacity-100" />
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    Pending:
      "bg-[oklch(0.78_0.16_75)]/15 text-[oklch(0.55_0.16_75)] dark:text-[oklch(0.85_0.16_75)]",
    Approved:
      "bg-[oklch(0.68_0.17_155)]/15 text-[oklch(0.5_0.17_155)] dark:text-[oklch(0.82_0.17_155)]",
    Rejected: "bg-destructive/15 text-destructive",
    Shortlisted: "bg-primary/15 text-primary",
    Interview: "bg-secondary/15 text-secondary",
  };
  return (
    <Badge
      variant="secondary"
      className={cn(
        "h-6 rounded-full border-none px-2.5 text-[11px] font-medium",
        map[status] || "bg-muted text-muted-foreground",
      )}
    >
      <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current" /> {status}
    </Badge>
  );
}

function ChartCard({
  id,
  title,
  subtitle,
  children,
  className,
  data,
}: {
  id: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
  data?: any[];
}) {
  return (
    <div id={id} className={cn("glass-panel rounded-2xl p-5", className)}>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="font-display text-base font-semibold">{title}</h3>
          {subtitle && (
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          )}
        </div>
        <WidgetMenu title={title} containerId={id} data={data} />
      </div>
      {children}
    </div>
  );
}

interface ChartTooltipPayload {
  name: string;
  value: string | number;
  color?: string;
  fill?: string;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: ChartTooltipPayload[];
  label?: string;
}

function ChartTooltip({ active, payload, label }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-border/70 bg-popover/95 px-3 py-2 text-xs shadow-lg backdrop-blur">
      {label && <div className="mb-1 font-medium">{label}</div>}
      {payload.map((p: ChartTooltipPayload, i: number) => (
        <div key={i} className="flex items-center gap-2">
          <span
            className="h-2 w-2 rounded-full"
            style={{ background: p.color || p.fill }}
          />
          <span className="text-muted-foreground">{p.name}:</span>
          <span className="font-medium">{p.value}</span>
        </div>
      ))}
    </div>
  );
}
