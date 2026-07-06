import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Download, Filter, Search, ChevronLeft, ChevronRight, CalendarClock, Plus, Video, MapPin, Clock, CheckCircle2, XCircle, User } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { PageHeader, StatTile } from "@/components/admin/PageHeader";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { toast } from "sonner";
import { exportToCSV, exportToExcel, exportToPDF } from "@/lib/export";
import { CustomGlassDatePicker } from "@/components/ui/custom-glass-date-picker";
import { CustomGlassTimePicker } from "@/components/ui/custom-glass-time-picker";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import {
  interviewsRepository,
  Interview,
  InterviewMode,
  InterviewStatus,
} from "@/repositories";

export const Route = createFileRoute("/_authenticated/dashboard/interviews")({
  component: InterviewsPage,
});

const STATUS_STYLES: Record<InterviewStatus, string> = {
  scheduled: "bg-primary/15 text-primary border-primary/30",
  completed: "bg-success/15 text-success border-success/30",
  cancelled: "bg-destructive/15 text-destructive border-destructive/30",
};

function InterviewsPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState("upcoming");
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [sortBy, setSortBy] = useState("date");
  const [order, setOrder] = useState("asc");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    candidate_name: "",
    role: "",
    interviewer: "",
    date: "",
    time: "",
    mode: "remote" as InterviewMode,
  });
  const limit = 10;

  const backendStatus = tab === "upcoming" ? "scheduled" : tab;

  // Queries
  const { data: paginatedData, isLoading: isInterviewsLoading } = useQuery({
    queryKey: ["interviews", { status: backendStatus, page, limit, q, sortBy, order }],
    queryFn: () => interviewsRepository.getInterviews({ status: backendStatus, page, limit, q, sortBy, order }),
  });

  const list = paginatedData?.data || [];
  const current_page = paginatedData?.current_page || 1;
  const last_page = paginatedData?.last_page || 1;
  const total = paginatedData?.total || 0;

  const { data: stats, isLoading: isStatsLoading } = useQuery({
    queryKey: ["interviews-stats"],
    queryFn: () => interviewsRepository.getInterviewsStats(),
  });

  // Mutations
  const scheduleMutation = useMutation({
    mutationFn: (newInterview: Omit<Interview, "id" | "status">) =>
      interviewsRepository.scheduleInterview(newInterview),
    onSuccess: () => {
      toast.success("Interview scheduled");
      queryClient.invalidateQueries({ queryKey: ["interviews"] });
      queryClient.invalidateQueries({ queryKey: ["interviews-stats"] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to schedule interview");
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: InterviewStatus }) =>
      interviewsRepository.updateInterviewStatus(id, status),
    onSuccess: (_, variables) => {
      toast.success(`Marked interview as ${variables.status}`);
      queryClient.invalidateQueries({ queryKey: ["interviews"] });
      queryClient.invalidateQueries({ queryKey: ["interviews-stats"] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to update interview");
    },
  });

  const handleScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    scheduleMutation.mutate(formData, {
      onSuccess: () => {
        setIsDialogOpen(false);
        setFormData({
          candidate_name: "",
          role: "",
          interviewer: "",
          date: "",
          time: "",
          mode: "remote",
        });
      },
    });
  };

  const updateStatus = (id: string, s: InterviewStatus) => {
    statusMutation.mutate({ id, status: s });
  };

  const handleExport = async (format: "csv" | "excel" | "pdf") => {
    const toastId = toast.loading(`Exporting as ${format.toUpperCase()}...`);
    try {
      const res = await interviewsRepository.getInterviews({
        limit: "all",
        q,
        status: tab !== "all" ? backendStatus : undefined,
        sortBy,
        order,
      });

      const filename = `interviews-${tab}.${format === "excel" ? "xlsx" : format}`;
      if (format === "csv") {
        exportToCSV(res.data, filename);
      } else if (format === "excel") {
        exportToExcel(res.data, filename);
      } else if (format === "pdf") {
        exportToPDF(res.data, filename, "Interviews Export");
      }

      toast.success(`Exported ${format.toUpperCase()} successfully`, { id: toastId });
    } catch (e) {
      toast.error("Failed to export data", { id: toastId });
    }
  };

  return (
    <div>
      <PageHeader
        title="Interviews"
        description="Track scheduled interviews, outcomes, and interviewer allocations."
        icon={CalendarClock}
        actions={
          <div className="flex gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="rounded-xl">
                  <Download className="mr-2 h-4 w-4" /> Export
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="rounded-xl">
                <DropdownMenuItem onClick={() => handleExport("csv")}>
                  Export as CSV
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExport("excel")}>
                  Export as Excel
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExport("pdf")}>
                  Export as PDF
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="rounded-xl">
                  <Filter className="mr-2 h-4 w-4" /> Filters
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-80 p-4 space-y-4 rounded-2xl">
                <h4 className="font-medium mb-2">Advanced Filters</h4>
                <div className="space-y-2">
                  <Label>Search</Label>
                  <Input 
                    placeholder="Search candidate..." 
                    value={q} 
                    onChange={(e) => { setQ(e.target.value); setPage(1); }}
                    className="rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Sort By</Label>
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="date">Date</SelectItem>
                      <SelectItem value="candidate_name">Candidate</SelectItem>
                      <SelectItem value="status">Status</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Order</Label>
                  <Select value={order} onValueChange={setOrder}>
                    <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="asc">Ascending</SelectItem>
                      <SelectItem value="desc">Descending</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </PopoverContent>
            </Popover>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="rounded-xl gradient-primary text-primary-foreground border-0">
                  <Plus className="mr-2 h-4 w-4" /> Schedule interview
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px] rounded-2xl">
                <DialogHeader>
                  <DialogTitle>Schedule Interview</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleScheduleSubmit} className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label htmlFor="candidate">Candidate</Label>
                    <Input
                      id="candidate_name"
                      required
                      value={formData.candidate_name}
                      onChange={(e) => setFormData({ ...formData, candidate_name: e.target.value })}
                      className="rounded-xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="role">Role</Label>
                    <Input
                      id="role"
                      required
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      className="rounded-xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="interviewer">Interviewer</Label>
                    <Input
                      id="interviewer"
                      required
                      value={formData.interviewer}
                      onChange={(e) => setFormData({ ...formData, interviewer: e.target.value })}
                      className="rounded-xl"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Date</Label>
                      <CustomGlassDatePicker
                        date={formData.date}
                        onDateChange={(val) => setFormData({ ...formData, date: val })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Time</Label>
                      <CustomGlassTimePicker
                        time={formData.time}
                        onTimeChange={(val) => setFormData({ ...formData, time: val })}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="mode">Mode</Label>
                    <Select
                      value={formData.mode}
                      onValueChange={(value: InterviewMode) => setFormData({ ...formData, mode: value })}
                    >
                      <SelectTrigger className="rounded-xl">
                        <SelectValue placeholder="Select mode" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="remote">Remote (Google Meet)</SelectItem>
                        <SelectItem value="in-person">In Person (Office)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <DialogFooter>
                    <Button type="button" variant="outline" className="rounded-xl" onClick={() => setIsDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" className="rounded-xl gradient-primary text-primary-foreground border-0">
                      Schedule
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {isStatsLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-[106px] animate-pulse rounded-2xl bg-muted/20 border border-border/60"
            />
          ))
        ) : (
          <>
            <StatTile
              label="This week"
              value={stats?.upcoming || 0}
              icon={CalendarClock}
              delta="Interviews scheduled"
            />
            <StatTile
              label="Completed"
              value={stats?.completed || 0}
              icon={CheckCircle2}
              delta="This month"
            />
            <StatTile
              label="Cancelled"
              value={stats?.cancelled || 0}
              icon={XCircle}
              delta="This month"
            />
            <StatTile
              label="Avg duration"
              value={stats?.avgDuration || "0m"}
              icon={Clock}
              delta="Across all rounds"
            />
          </>
        )}
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mb-4 rounded-xl">
          <TabsTrigger value="upcoming" className="rounded-lg" onClick={() => setPage(1)}>
            Upcoming
          </TabsTrigger>
          <TabsTrigger value="completed" className="rounded-lg" onClick={() => setPage(1)}>
            Completed
          </TabsTrigger>
          <TabsTrigger value="cancelled" className="rounded-lg" onClick={() => setPage(1)}>
            Cancelled
          </TabsTrigger>
        </TabsList>
        <TabsContent value={tab} className="space-y-3">
          {isInterviewsLoading
            ? Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="h-28 animate-pulse rounded-2xl bg-muted/20 border border-border/60"
                />
              ))
            : list.map((i) => (
                <div
                  key={i.id}
                  className="rounded-2xl border border-border/60 bg-card/60 p-5 backdrop-blur-sm transition hover:border-primary/40"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                      <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary">
                        <div className="text-center">
                          <div className="text-[10px] font-medium uppercase">
                            {new Date(i.date).toLocaleString("en", {
                              month: "short",
                            })}
                          </div>
                          <div className="text-lg font-semibold leading-none">
                            {new Date(i.date).getDate()}
                          </div>
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{i.candidate_name}</span>
                          <Badge
                            variant="outline"
                            className={`rounded-full border ${STATUS_STYLES[i.status]}`}
                          >
                            {i.status}
                          </Badge>
                        </div>
                        <div className="mt-0.5 text-sm text-muted-foreground">
                          {i.role} · {i.id}
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" /> {i.time}
                          </span>
                          <span className="flex items-center gap-1">
                            {i.mode === "remote" ? (
                              <Video className="h-3 w-3" />
                            ) : (
                              <MapPin className="h-3 w-3" />
                            )}{" "}
                            {i.mode === "remote"
                              ? "Google Meet"
                              : "Karachi office"}
                          </span>
                          <span className="flex items-center gap-1">
                            <User className="h-3 w-3" /> {i.interviewer}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="bg-secondary/20 text-xs">
                          {i.interviewer
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      {i.status === "scheduled" && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            className="rounded-xl"
                            onClick={() => updateStatus(i.id, "cancelled")}
                          >
                            Cancel
                          </Button>
                          <Button
                            size="sm"
                            className="rounded-xl gradient-primary text-primary-foreground border-0"
                            onClick={() => updateStatus(i.id, "completed")}
                          >
                            Complete
                          </Button>
                        </>
                      )}
                      {i.status === "completed" && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="rounded-xl"
                        >
                          View feedback
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
          {!isInterviewsLoading && list.length === 0 && (
            <div className="rounded-2xl border border-dashed border-border/60 py-16 text-center text-sm text-muted-foreground">
              No interviews in this bucket.
            </div>
          )}

          {/* Pagination */}
          {!isInterviewsLoading && total > 0 && (
            <div className="mt-6 flex items-center justify-between border-t border-border/60 pt-4">
              <div className="text-sm text-muted-foreground">
                Showing {list.length} of {total} interviews
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-xl"
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={current_page === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <div className="text-sm font-medium">
                  Page {current_page} of {last_page}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-xl"
                  onClick={() => setPage(p => Math.min(last_page, p + 1))}
                  disabled={current_page === last_page}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
