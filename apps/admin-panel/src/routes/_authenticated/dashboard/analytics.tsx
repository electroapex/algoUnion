import { createFileRoute } from "@tanstack/react-router";
import { BarChart3, TrendingUp, Users, Award, Clock } from "lucide-react";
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
import { PageHeader, StatTile } from "@/components/admin/PageHeader";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { analyticsRepository } from "@/repositories";
import { useState } from "react";
import { DateRange } from "react-day-picker";
import { DateTimeRangePicker } from "@/components/ui/date-time-range-picker";

export const Route = createFileRoute("/_authenticated/dashboard/analytics")({
  component: AnalyticsPage,
});

const COLORS = [
  "hsl(217 91% 60%)",
  "hsl(262 83% 62%)",
  "hsl(190 92% 50%)",
  "hsl(160 84% 44%)",
  "hsl(38 92% 55%)",
];

function AnalyticsPage() {
  const [timeframe, setTimeframe] = useState("30d");
  const [dateRange, setDateRange] = useState<DateRange | undefined>();

  const { data: analytics, isLoading } = useQuery({
    queryKey: ["analytics-summary", timeframe, dateRange],
    queryFn: () => analyticsRepository.getAnalyticsSummary({ 
      timeframe,
      ...(timeframe === "custom" && dateRange?.from ? { start_date: dateRange.from.toISOString() } : {}),
      ...(timeframe === "custom" && dateRange?.to ? { end_date: dateRange.to.toISOString() } : {})
    }),
  });

  return (
    <div>
      <PageHeader
        title="Analytics"
        description="Deep insights across recruitment funnel, sources, and site traffic."
        icon={BarChart3}
        actions={
          <div className="flex items-center gap-2">
            <Tabs value={timeframe} onValueChange={setTimeframe}>
              <TabsList className="rounded-xl">
                <TabsTrigger value="7d" className="rounded-lg">
                  7d
                </TabsTrigger>
                <TabsTrigger value="30d" className="rounded-lg">
                  30d
                </TabsTrigger>
                <TabsTrigger value="90d" className="rounded-lg">
                  90d
                </TabsTrigger>
                <TabsTrigger value="1y" className="rounded-lg">
                  1y
                </TabsTrigger>
                <TabsTrigger value="custom" className="rounded-lg">
                  Custom
                </TabsTrigger>
              </TabsList>
            </Tabs>
            {timeframe === "custom" && (
              <DateTimeRangePicker date={dateRange} setDate={setDateRange} />
            )}
          </div>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-[106px] animate-pulse rounded-2xl bg-muted/20 border border-border/60"
            />
          ))
        ) : (
          <>
            <StatTile
              label="Total applications"
              value={analytics?.stats.totalApplications || "0"}
              icon={Users}
              delta="+0% vs prev"
            />
            <StatTile
              label="Conversion rate"
              value={analytics?.stats.conversionRate || "0%"}
              icon={TrendingUp}
              delta="Applied → hired"
            />
            <StatTile
              label="Avg time-to-hire"
              value={analytics?.stats.avgTimeToHire || "0d"}
              icon={Clock}
              delta="-0d vs prev"
            />
            <StatTile
              label="Offer acceptance"
              value={analytics?.stats.offerAcceptance || "0%"}
              icon={Award}
              delta="+0% vs prev"
            />
          </>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-border/60 bg-card/60 p-5 backdrop-blur-sm lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display font-semibold">
                Applications vs hires
              </h3>
              <p className="text-xs text-muted-foreground">
                Monthly trend across 12 months
              </p>
            </div>
          </div>
          <div className="h-72">
            {isLoading ? (
              <div className="h-full w-full animate-pulse rounded-xl bg-muted/20" />
            ) : (analytics?.conversion || []).length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                No monthly trend data available
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics?.conversion}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="hsl(var(--border) / 0.4)"
                  />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 11 }}
                    stroke="hsl(var(--muted-foreground))"
                  />
                  <YAxis
                    tick={{ fontSize: 11 }}
                    stroke="hsl(var(--muted-foreground))"
                  />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 12,
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="applied"
                    stroke="hsl(217 91% 60%)"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="hired"
                    stroke="hsl(160 84% 44%)"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-border/60 bg-card/60 p-5 backdrop-blur-sm">
          <h3 className="mb-4 font-display font-semibold">
            Application sources
          </h3>
          <div className="h-56">
            {isLoading ? (
              <div className="h-full w-full animate-pulse rounded-xl bg-muted/20" />
            ) : (analytics?.sources || []).length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                No source distribution data available
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics?.sources}
                    innerRadius={45}
                    outerRadius={80}
                    dataKey="value"
                    paddingAngle={3}
                  >
                    {analytics?.sources.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="mt-2 space-y-1.5">
            {!isLoading &&
              (analytics?.sources || []).map((s, i) => (
                <div
                  key={s.name}
                  className="flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ background: COLORS[i] }}
                    />
                    {s.name}
                  </div>
                  <span className="font-medium tabular-nums">{s.value}%</span>
                </div>
              ))}
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-border/60 bg-card/60 p-5 backdrop-blur-sm">
          <h3 className="mb-4 font-display font-semibold">
            Recruitment funnel
          </h3>
          <div className="h-64">
            {isLoading ? (
              <div className="h-full w-full animate-pulse rounded-xl bg-muted/20" />
            ) : (analytics?.funnel || []).length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                No funnel stages available
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics?.funnel} layout="vertical">
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="hsl(var(--border) / 0.4)"
                  />
                  <XAxis
                    type="number"
                    tick={{ fontSize: 11 }}
                    stroke="hsl(var(--muted-foreground))"
                  />
                  <YAxis
                    type="category"
                    dataKey="stage"
                    tick={{ fontSize: 11 }}
                    stroke="hsl(var(--muted-foreground))"
                    width={80}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 12,
                    }}
                  />
                  <Bar
                    dataKey="value"
                    fill="hsl(217 91% 60%)"
                    radius={[0, 8, 8, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-border/60 bg-card/60 p-5 backdrop-blur-sm">
          <h3 className="mb-4 font-display font-semibold">Website traffic</h3>
          <div className="h-64">
            {isLoading ? (
              <div className="h-full w-full animate-pulse rounded-xl bg-muted/20" />
            ) : (analytics?.traffic || []).length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                No traffic data available
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics?.traffic}>
                  <defs>
                    <linearGradient id="v" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="0%"
                        stopColor="hsl(217 91% 60%)"
                        stopOpacity={0.4}
                      />
                      <stop
                        offset="100%"
                        stopColor="hsl(217 91% 60%)"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="hsl(var(--border) / 0.4)"
                  />
                  <XAxis
                    dataKey="d"
                    tick={{ fontSize: 11 }}
                    stroke="hsl(var(--muted-foreground))"
                  />
                  <YAxis
                    tick={{ fontSize: 11 }}
                    stroke="hsl(var(--muted-foreground))"
                  />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 12,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="visitors"
                    stroke="hsl(217 91% 60%)"
                    fill="url(#v)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
