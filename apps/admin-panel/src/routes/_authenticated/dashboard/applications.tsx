import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  FileText,
  Search,
  Filter,
  Download,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  MoreHorizontal,
  Mail,
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { PageHeader, StatTile } from "@/components/admin/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import {
  applicationsRepository,
  Application,
  ApplicationStatus,
} from "@/repositories";

export const Route = createFileRoute("/_authenticated/dashboard/applications")({
  component: ApplicationsPage,
});

const STATUS_STYLES: Record<ApplicationStatus, string> = {
  pending: "bg-warning/15 text-warning border-warning/30",
  shortlisted: "bg-primary/15 text-primary border-primary/30",
  interview: "bg-accent/15 text-accent-foreground border-accent/30",
  approved: "bg-success/15 text-success border-success/30",
  rejected: "bg-destructive/15 text-destructive border-destructive/30",
};

function ApplicationsPage() {
  const queryClient = useQueryClient();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<string>("all");
  const [program, setProgram] = useState<string>("all");
  const [selected, setSelected] = useState<Application | null>(null);

  // Queries
  const { data: apps = [], isLoading: isAppsLoading } = useQuery({
    queryKey: ["applications"],
    queryFn: () => applicationsRepository.getApplications(),
  });

  const { data: stats, isLoading: isStatsLoading } = useQuery({
    queryKey: ["applications-stats"],
    queryFn: () => applicationsRepository.getApplicationsStats(),
  });

  // Mutations
  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: ApplicationStatus }) =>
      applicationsRepository.updateApplicationStatus(id, status),
    onSuccess: (_, variables) => {
      toast.success(`Marked ${variables.id} as ${variables.status}`);
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      queryClient.invalidateQueries({ queryKey: ["applications-stats"] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to update status");
    },
  });

  const update = (id: string, s: ApplicationStatus) => {
    updateMutation.mutate({ id, status: s });
  };

  const filtered = useMemo(() => {
    return apps.filter((a) => {
      const q = query.toLowerCase();
      if (q && !`${a.name} ${a.email} ${a.id}`.toLowerCase().includes(q))
        return false;
      if (status !== "all" && a.status !== status) return false;
      if (program !== "all" && a.program !== program) return false;
      return true;
    });
  }, [apps, query, status, program]);

  const programs = useMemo(() => {
    return Array.from(new Set(apps.map((a) => a.program)));
  }, [apps]);

  return (
    <div>
      <PageHeader
        title="Applications"
        description="Review, filter, and action every incoming internship application."
        icon={FileText}
        actions={
          <>
            <Button
              variant="outline"
              className="rounded-xl"
              onClick={() => toast.success("Exported CSV")}
            >
              <Download className="mr-2 h-4 w-4" /> Export
            </Button>
            <Button className="rounded-xl gradient-primary text-primary-foreground border-0">
              <Filter className="mr-2 h-4 w-4" /> Advanced filters
            </Button>
          </>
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
              label="Total"
              value={stats?.total || 0}
              icon={FileText}
              delta="+0% vs last week"
            />
            <StatTile
              label="Pending review"
              value={stats?.pending || 0}
              icon={Clock}
              delta="Awaiting action"
            />
            <StatTile
              label="In interview"
              value={stats?.interview || 0}
              icon={CheckCircle2}
              delta="Scheduled this week"
            />
            <StatTile
              label="Approved"
              value={stats?.approved || 0}
              icon={CheckCircle2}
              delta="Ready to onboard"
            />
          </>
        )}
      </div>

      <div className="rounded-2xl border border-border/60 bg-card/60 p-4 backdrop-blur-sm">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by name, email, or ID..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-10 rounded-xl pl-9"
            />
          </div>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="h-10 w-full rounded-xl sm:w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="shortlisted">Shortlisted</SelectItem>
              <SelectItem value="interview">In interview</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
          <Select value={program} onValueChange={setProgram}>
            <SelectTrigger className="h-10 w-full rounded-xl sm:w-[200px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All programs</SelectItem>
              {programs.map((p) => (
                <SelectItem key={p} value={p}>
                  {p}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/60 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                <th className="pb-3 pl-2">Candidate</th>
                <th className="pb-3">Program</th>
                <th className="pb-3">City</th>
                <th className="pb-3">Applied</th>
                <th className="pb-3">Score</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 pr-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isAppsLoading
                ? Array.from({ length: 4 }).map((_, i) => (
                    <tr
                      key={i}
                      className="animate-pulse border-b border-border/40"
                    >
                      <td colSpan={7} className="py-4">
                        <div className="h-8 rounded bg-muted/20" />
                      </td>
                    </tr>
                  ))
                : filtered.map((a) => (
                    <tr
                      key={a.id}
                      className="border-b border-border/40 last:border-0 hover:bg-muted/30"
                    >
                      <td className="py-3 pl-2">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9">
                            <AvatarFallback className="bg-primary/15 text-primary text-xs">
                              {a.name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <div className="truncate font-medium">{a.name}</div>
                            <div className="truncate text-xs text-muted-foreground">
                              {a.id} · {a.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 text-muted-foreground">
                        {a.program}
                      </td>
                      <td className="py-3 text-muted-foreground">{a.city}</td>
                      <td className="py-3 text-muted-foreground">
                        {a.applied}
                      </td>
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-muted">
                            <div
                              className="h-full rounded-full bg-primary"
                              style={{ width: `${a.score}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium tabular-nums">
                            {a.score}
                          </span>
                        </div>
                      </td>
                      <td className="py-3">
                        <Badge
                          variant="outline"
                          className={`rounded-full border ${STATUS_STYLES[a.status]}`}
                        >
                          {a.status}
                        </Badge>
                      </td>
                      <td className="py-3 pr-2 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 rounded-lg"
                            onClick={() => setSelected(a)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 rounded-lg p-0"
                              >
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-44">
                              <DropdownMenuItem
                                onClick={() => update(a.id, "shortlisted")}
                              >
                                Shortlist
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => update(a.id, "interview")}
                              >
                                Schedule interview
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => update(a.id, "approved")}
                              >
                                Approve
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-destructive"
                                onClick={() => update(a.id, "rejected")}
                              >
                                Reject
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </td>
                    </tr>
                  ))}
              {!isAppsLoading && filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="py-12 text-center text-sm text-muted-foreground"
                  >
                    No applications match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Showing {filtered.length} of {apps.length}
          </span>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="sm" className="h-8 rounded-lg">
              Previous
            </Button>
            <Button variant="outline" size="sm" className="h-8 rounded-lg">
              Next
            </Button>
          </div>
        </div>
      </div>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-lg rounded-2xl">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>{selected.name}</DialogTitle>
                <DialogDescription>
                  {selected.id} · {selected.email}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="text-xs text-muted-foreground">Program</div>
                    <div className="font-medium">{selected.program}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">City</div>
                    <div className="font-medium">{selected.city}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Applied</div>
                    <div className="font-medium">{selected.applied}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Score</div>
                    <div className="font-medium">{selected.score}/100</div>
                  </div>
                </div>
                <div>
                  <div className="mb-2 text-xs text-muted-foreground">
                    Skills
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selected.skills.map((s) => (
                      <Badge
                        key={s}
                        variant="secondary"
                        className="rounded-full"
                      >
                        {s}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
              <DialogFooter className="gap-2">
                <Button
                  variant="outline"
                  className="rounded-xl"
                  onClick={() => toast.success("Email drafted")}
                >
                  <Mail className="mr-2 h-4 w-4" /> Email
                </Button>
                <Button
                  className="rounded-xl gradient-primary text-primary-foreground border-0"
                  onClick={() => {
                    update(selected.id, "approved");
                    setSelected(null);
                  }}
                >
                  <CheckCircle2 className="mr-2 h-4 w-4" /> Approve
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
