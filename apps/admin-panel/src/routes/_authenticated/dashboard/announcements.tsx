import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { Megaphone, Send, Users, Plus, Download, Filter, Search } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { PageHeader, StatTile } from "@/components/admin/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  announcementsRepository,
  Announcement,
  AnnouncementStatus,
} from "@/repositories";
import { exportToCSV } from "@/lib/export";

export const Route = createFileRoute("/_authenticated/dashboard/announcements")({
  component: AnnouncementsPage,
});

const STATUS_STYLES: Record<AnnouncementStatus, string> = {
  sent: "bg-success/15 text-success border-success/30",
  scheduled: "bg-primary/15 text-primary border-primary/30",
  draft: "bg-warning/15 text-warning border-warning/30",
};

function AnnouncementsPage() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<{
    title: string;
    body: string;
    audience: string;
    status: "scheduled" | "sent" | "draft";
  }>({
    title: "",
    body: "",
    audience: "All applicants",
    status: "scheduled",
  });
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(15);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [sortBy, setSortBy] = useState("date");
  const [order, setOrder] = useState("desc");

  const queryParams = useMemo(() => {
    const p: any = { page, limit, sortBy, order };
    if (q) p.q = q;
    if (status && status !== "all") p.status = status;
    return p;
  }, [page, limit, q, status, sortBy, order]);

  // Queries
  const { data: appsData, isLoading: isItemsLoading } = useQuery({
    queryKey: ["announcements", queryParams],
    queryFn: () => announcementsRepository.getAnnouncements(queryParams),
  });

  const items: Announcement[] = appsData?.data || [];
  const total = appsData?.total || 0;
  const current_page = appsData?.current_page || 1;
  const last_page = appsData?.last_page || 1;

  const { data: stats, isLoading: isStatsLoading } = useQuery({
    queryKey: ["announcements-stats"],
    queryFn: () => announcementsRepository.getAnnouncementsStats(),
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: (newAnn: {
      title: string;
      body: string;
      audience: string;
      status: "scheduled" | "sent" | "draft";
    }) => announcementsRepository.createAnnouncement(newAnn),
    onSuccess: () => {
      toast.success("Announcement queued");
      queryClient.invalidateQueries({ queryKey: ["announcements"] });
      queryClient.invalidateQueries({ queryKey: ["announcements-stats"] });
      setForm({ title: "", body: "", audience: "All applicants", status: "scheduled" });
      setIsDialogOpen(false);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to create announcement");
    },
  });

  const handleSend = () => {
    if (!form.title.trim()) {
      toast.error("Title required");
      return;
    }
    createMutation.mutate({
      title: form.title,
      body: form.body,
      audience: form.audience,
      status: form.status,
    });
  };

  const handleExport = async () => {
    try {
      const res = await announcementsRepository.getAnnouncements({
        ...queryParams,
        page: 1,
        limit: 10000,
      });
      exportToCSV(res.data, "announcements_export.csv");
      toast.success("Exported CSV");
    } catch (err) {
      toast.error("Failed to export data");
    }
  };

  return (
    <div>
      <PageHeader
        title="Announcements"
        description="Broadcast updates to applicants, students, and staff."
        icon={Megaphone}
        actions={
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="rounded-xl"
              onClick={handleExport}
            >
              <Download className="mr-2 h-4 w-4" /> Export
            </Button>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="rounded-xl">
                  <Filter className="mr-2 h-4 w-4" /> Filters
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80 p-4" align="end">
                <div className="space-y-4">
                  <h4 className="font-medium leading-none">Filters</h4>
                  <div className="space-y-2">
                    <Label>Status</Label>
                    <Select value={status} onValueChange={(val) => { setStatus(val); setPage(1); }}>
                      <SelectTrigger>
                        <SelectValue placeholder="All statuses" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All statuses</SelectItem>
                        <SelectItem value="sent">Sent</SelectItem>
                        <SelectItem value="scheduled">Scheduled</SelectItem>
                        <SelectItem value="draft">Draft</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Sort By</Label>
                    <Select value={sortBy} onValueChange={(val) => { setSortBy(val); setPage(1); }}>
                      <SelectTrigger>
                        <SelectValue placeholder="Sort by" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="date">Date</SelectItem>
                        <SelectItem value="title">Title</SelectItem>
                        <SelectItem value="opens">Opens</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Order</Label>
                    <Select value={order} onValueChange={(val) => { setOrder(val); setPage(1); }}>
                      <SelectTrigger>
                        <SelectValue placeholder="Order" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="desc">Descending</SelectItem>
                        <SelectItem value="asc">Ascending</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="rounded-xl gradient-primary text-primary-foreground border-0">
                  <Plus className="mr-2 h-4 w-4" /> New announcement
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>New announcement</DialogTitle>
                  <DialogDescription>
                    Create a new announcement to broadcast updates.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="annTitle">Title</Label>
                    <Input
                      id="annTitle"
                      className="rounded-xl"
                      placeholder="What's happening?"
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Type</Label>
                    <Select
                      value={form.audience}
                      onValueChange={(v) => setForm({ ...form, audience: v })}
                    >
                      <SelectTrigger className="rounded-xl">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="All applicants">All applicants</SelectItem>
                        <SelectItem value="Frontend shortlist">Frontend shortlist</SelectItem>
                        <SelectItem value="DevOps intake">DevOps intake</SelectItem>
                        <SelectItem value="Alumni">Alumni network</SelectItem>
                        <SelectItem value="Newsletter">Public newsletter</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Status</Label>
                    <Select
                      value={form.status}
                      onValueChange={(v: "scheduled" | "sent" | "draft") => setForm({ ...form, status: v })}
                    >
                      <SelectTrigger className="rounded-xl">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="scheduled">Scheduled</SelectItem>
                        <SelectItem value="sent">Sent</SelectItem>
                        <SelectItem value="draft">Draft</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="annMsg">Content</Label>
                    <Textarea
                      id="annMsg"
                      className="rounded-xl"
                      rows={5}
                      value={form.body}
                      onChange={(e) => setForm({ ...form, body: e.target.value })}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    className="rounded-xl"
                    onClick={() => setIsDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    className="rounded-xl gradient-primary text-primary-foreground border-0"
                    onClick={handleSend}
                    disabled={isItemsLoading || createMutation.isPending}
                  >
                    Send announcement
                  </Button>
                </DialogFooter>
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
              label="Sent this month"
              value={stats?.sent || 0}
              icon={Send}
              delta="Across all channels"
            />
            <StatTile
              label="Scheduled"
              value={stats?.scheduled || 0}
              icon={Megaphone}
              delta="Upcoming"
            />
            <StatTile
              label="Total recipients"
              value={(stats?.recipients || 0).toLocaleString()}
              icon={Users}
              delta="This month"
            />
            <StatTile
              label="Avg open rate"
              value={stats?.avgOpenRate || "0%"}
              icon={Send}
              delta="Openings performance"
            />
          </>
        )}
      </div>

      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search announcements..."
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
            className="h-10 rounded-xl pl-9"
          />
        </div>
        {isItemsLoading
          ? Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-20 animate-pulse rounded-2xl bg-muted/20 border border-border/60"
              />
            ))
          : items.map((a) => (
              <div
                key={a.id}
                className="rounded-2xl border border-border/60 bg-card/60 p-5 backdrop-blur-sm transition hover:border-primary/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate font-medium">{a.title}</h3>
                      <Badge
                        variant="outline"
                        className={`rounded-full border ${STATUS_STYLES[a.status]}`}
                      >
                        {a.status}
                      </Badge>
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {a.audience} · {a.date}
                    </div>
                  </div>
                  {a.status === "sent" && (
                    <div className="text-right text-xs">
                      <div className="font-medium">
                        {a.sent.toLocaleString()} sent
                      </div>
                      <div className="text-muted-foreground">
                        {a.sent > 0
                          ? Math.round((a.opens / a.sent) * 100)
                          : 0}
                        % opens
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
        {!isItemsLoading && items.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border/60 py-16 text-center text-sm text-muted-foreground">
            No announcements found.
          </div>
        )}

        <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Showing page {current_page} of {last_page} ({total} total)
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              className="h-8 rounded-lg"
              disabled={current_page <= 1}
              onClick={() => setPage(p => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-8 rounded-lg"
              disabled={current_page >= last_page}
              onClick={() => setPage(p => Math.min(last_page, p + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
