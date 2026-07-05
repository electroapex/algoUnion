import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Megaphone, Send, Users } from "lucide-react";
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
import { toast } from "sonner";
import {
  announcementsRepository,
  Announcement,
  AnnouncementStatus,
} from "@/repositories";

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
  const [form, setForm] = useState({
    title: "",
    body: "",
    audience: "All applicants",
  });

  // Queries
  const { data: items = [], isLoading: isItemsLoading } = useQuery({
    queryKey: ["announcements"],
    queryFn: () => announcementsRepository.getAnnouncements(),
  });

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
      setForm({ title: "", body: "", audience: "All applicants" });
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
      status: "scheduled",
    });
  };

  return (
    <div>
      <PageHeader
        title="Announcements"
        description="Broadcast updates to applicants, students, and staff."
        icon={Megaphone}
        actions={
          <Badge variant="secondary" className="rounded-full">
            Realtime delivery
          </Badge>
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

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-border/60 bg-card/60 p-6 backdrop-blur-sm lg:col-span-1">
          <h3 className="mb-4 font-display font-semibold">Compose</h3>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="annTitle">Title</Label>
              <Input
                id="annTitle"
                className="h-11 rounded-xl"
                placeholder="What's happening?"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Audience</Label>
              <Select
                value={form.audience}
                onValueChange={(v) => setForm({ ...form, audience: v })}
              >
                <SelectTrigger className="h-11 rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All applicants">All applicants</SelectItem>
                  <SelectItem value="Frontend shortlist">
                    Frontend shortlist
                  </SelectItem>
                  <SelectItem value="DevOps intake">DevOps intake</SelectItem>
                  <SelectItem value="Alumni">Alumni network</SelectItem>
                  <SelectItem value="Newsletter">Public newsletter</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="annMsg">Message</Label>
              <Textarea
                id="annMsg"
                className="rounded-xl"
                rows={5}
                value={form.body}
                onChange={(e) => setForm({ ...form, body: e.target.value })}
              />
            </div>
            <Button
              className="h-11 w-full rounded-xl gradient-primary text-primary-foreground border-0"
              onClick={handleSend}
              disabled={isItemsLoading}
            >
              <Send className="mr-2 h-4 w-4" /> Send announcement
            </Button>
          </div>
        </div>

        <div className="space-y-3 lg:col-span-2">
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
        </div>
      </div>
    </div>
  );
}
