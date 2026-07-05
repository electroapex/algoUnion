import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  CalendarClock,
  Plus,
  Video,
  MapPin,
  Clock,
  CheckCircle2,
  XCircle,
  User,
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { PageHeader, StatTile } from "@/components/admin/PageHeader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { toast } from "sonner";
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

  // Queries
  const { data: interviews = [], isLoading: isInterviewsLoading } = useQuery({
    queryKey: ["interviews"],
    queryFn: () => interviewsRepository.getInterviews(),
  });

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

  const handleScheduleMock = () => {
    // Interactive schedule trigger to verify layout interaction
    scheduleMutation.mutate({
      candidate: "New Applicant",
      role: "Engineering Intern",
      interviewer: "Hassan Ali",
      date: new Date(Date.now() + 86400000).toISOString().slice(0, 10), // tomorrow
      time: "10:00 AM",
      mode: "remote",
    });
  };

  const updateStatus = (id: string, s: InterviewStatus) => {
    statusMutation.mutate({ id, status: s });
  };

  const upcoming = interviews.filter((i) => i.status === "scheduled");
  const completed = interviews.filter((i) => i.status === "completed");
  const cancelled = interviews.filter((i) => i.status === "cancelled");

  const list =
    tab === "upcoming" ? upcoming : tab === "completed" ? completed : cancelled;

  return (
    <div>
      <PageHeader
        title="Interviews"
        description="Track scheduled interviews, outcomes, and interviewer allocations."
        icon={CalendarClock}
        actions={
          <Button
            className="rounded-xl gradient-primary text-primary-foreground border-0"
            onClick={handleScheduleMock}
          >
            <Plus className="mr-2 h-4 w-4" /> Schedule interview
          </Button>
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
          <TabsTrigger value="upcoming" className="rounded-lg">
            Upcoming ({upcoming.length})
          </TabsTrigger>
          <TabsTrigger value="completed" className="rounded-lg">
            Completed ({completed.length})
          </TabsTrigger>
          <TabsTrigger value="cancelled" className="rounded-lg">
            Cancelled ({cancelled.length})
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
                          <span className="font-medium">{i.candidate}</span>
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
        </TabsContent>
      </Tabs>
    </div>
  );
}
