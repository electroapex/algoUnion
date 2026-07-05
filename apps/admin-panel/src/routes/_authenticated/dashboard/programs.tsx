import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Briefcase,
  Plus,
  Users,
  Calendar,
  MapPin,
  MoreVertical,
  Search,
  Download,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { PageHeader, StatTile } from "@/components/admin/PageHeader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { programsRepository, Program, ProgramStatus } from "@/repositories";
import { exportToCSV } from "@/lib/export";

export const Route = createFileRoute("/_authenticated/dashboard/programs")({
  component: ProgramsPage,
});

const STATUS_STYLES: Record<ProgramStatus, string> = {
  open: "bg-success/15 text-success border-success/30",
  closed: "bg-muted text-muted-foreground border-border",
  draft: "bg-warning/15 text-warning border-warning/30",
};

function ProgramsPage() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  // Form states
  const [name, setName] = useState("");
  const [track, setTrack] = useState("");
  const [location, setLocation] = useState("");
  const [seats, setSeats] = useState(12);
  const [duration, setDuration] = useState("8 weeks");
  const [formStatus, setFormStatus] = useState<ProgramStatus>("draft");

  // Filter states
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [sortBy, setSortBy] = useState("name");
  const [order, setOrder] = useState("asc");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(15);

  // Queries
  const { data: programsData, isLoading: isProgramsLoading } = useQuery({
    queryKey: ["programs", page, limit, query, status, sortBy, order],
    queryFn: () => programsRepository.getPrograms({
      page,
      limit,
      q: query || undefined,
      status: status !== "all" ? status : undefined,
      sortBy: sortBy !== "name" ? sortBy : undefined,
      order: order !== "asc" ? order : undefined,
    }),
  });

  const programs = programsData?.data || [];
  const pagination = programsData ? {
    current_page: programsData.current_page,
    last_page: programsData.last_page,
    total: programsData.total,
  } : null;

  const { data: stats, isLoading: isStatsLoading } = useQuery({
    queryKey: ["programs-stats"],
    queryFn: () => programsRepository.getProgramsStats(),
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: (newProgram: Omit<Program, "id" | "applied">) =>
      programsRepository.createProgram(newProgram),
    onSuccess: () => {
      toast.success("Program created");
      queryClient.invalidateQueries({ queryKey: ["programs"] });
      queryClient.invalidateQueries({ queryKey: ["programs-stats"] });
      setOpen(false);
      setName("");
      setTrack("");
      setLocation("");
      setSeats(12);
      setDuration("8 weeks");
      setFormStatus("draft");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to create program");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => programsRepository.deleteProgram(id),
    onSuccess: () => {
      toast.success("Program deleted");
      queryClient.invalidateQueries({ queryKey: ["programs"] });
      queryClient.invalidateQueries({ queryKey: ["programs-stats"] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to delete program");
    },
  });

  const handleCreate = () => {
    if (!name.trim()) {
      toast.error("Program name required");
      return;
    }
    createMutation.mutate({
      name,
      track: track || "Engineering",
      location: location || "Remote",
      seats,
      starts: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10), // 2 weeks out
      duration,
      status: formStatus,
    });
  };

  const handleDelete = (id: string) => {
    deleteMutation.mutate(id);
  };

  const handleExport = async () => {
    try {
      const allData = await programsRepository.getPrograms({
        limit: "all",
        q: query || undefined,
        status: status !== "all" ? status : undefined,
        sortBy: sortBy !== "name" ? sortBy : undefined,
        order: order !== "asc" ? order : undefined,
      });
      exportToCSV(allData.data, "programs_export.csv");
    } catch (err: any) {
      toast.error(err.message || "Failed to export data");
    }
  };

  return (
    <div>
      <PageHeader
        title="Internship Programs"
        description="Manage cohorts, tracks, and application windows."
        icon={Briefcase}
        actions={
          <Button
            className="rounded-xl gradient-primary text-primary-foreground border-0"
            onClick={() => setOpen(true)}
          >
            <Plus className="mr-2 h-4 w-4" /> New program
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
              label="Active programs"
              value={stats?.active || 0}
              icon={Briefcase}
              delta="Accepting applications"
            />
            <StatTile
              label="Total seats"
              value={stats?.seats || 0}
              icon={Users}
              delta="Across cohorts"
            />
            <StatTile
              label="Total applicants"
              value={stats?.applicants || 0}
              icon={Users}
              delta="This season"
            />
            <StatTile
              label="Drafts"
              value={stats?.drafts || 0}
              icon={Briefcase}
              delta="Awaiting publish"
            />
          </>
        )}
      </div>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search programs..."
            className="h-10 pl-9 rounded-xl"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="flex items-center gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="h-10 rounded-xl">
                <SlidersHorizontal className="mr-2 h-4 w-4" /> Advanced Filters
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80 rounded-2xl p-4">
              <div className="space-y-4">
                <h4 className="font-medium">Filter programs</h4>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={status} onValueChange={(val) => { setStatus(val); setPage(1); }}>
                    <SelectTrigger className="rounded-xl">
                      <SelectValue placeholder="All statuses" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All statuses</SelectItem>
                      <SelectItem value="open">Open</SelectItem>
                      <SelectItem value="closed">Closed</SelectItem>
                      <SelectItem value="draft">Draft</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-2">
                    <Label>Sort By</Label>
                    <Select value={sortBy} onValueChange={(val) => { setSortBy(val); setPage(1); }}>
                      <SelectTrigger className="rounded-xl">
                        <SelectValue placeholder="Sort" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="name">Name</SelectItem>
                        <SelectItem value="starts">Start Date</SelectItem>
                        <SelectItem value="seats">Seats</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Order</Label>
                    <Select value={order} onValueChange={(val) => { setOrder(val); setPage(1); }}>
                      <SelectTrigger className="rounded-xl">
                        <SelectValue placeholder="Order" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="asc">Ascending</SelectItem>
                        <SelectItem value="desc">Descending</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </PopoverContent>
          </Popover>
          <Button
            variant="outline"
            className="h-10 rounded-xl"
            onClick={handleExport}
          >
            <Download className="mr-2 h-4 w-4" /> Export CSV
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {isProgramsLoading
          ? Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-64 animate-pulse rounded-2xl bg-muted/20 border border-border/60"
              />
            ))
          : programs.map((p) => {
              const fill =
                p.seats > 0
                  ? Math.min(
                      100,
                      Math.round((p.applied / (p.seats * 20)) * 100),
                    )
                  : 0;
              return (
                <div
                  key={p.id}
                  className="group rounded-2xl border border-border/60 bg-card/60 p-5 backdrop-blur-sm transition hover:border-primary/40 hover:shadow-lg"
                >
                  <div className="flex items-start justify-between">
                    <Badge
                      variant="outline"
                      className={`rounded-full border ${STATUS_STYLES[p.status]}`}
                    >
                      {p.status}
                    </Badge>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 rounded-lg p-0 opacity-0 group-hover:opacity-100"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => toast.success("Edit opened")}
                        >
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => toast.success("Duplicated")}
                        >
                          Duplicate
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => handleDelete(p.id)}
                        >
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  <h3 className="mt-3 font-display text-lg font-semibold tracking-tight">
                    {p.name}
                  </h3>
                  <div className="mt-1 text-sm text-muted-foreground">
                    {p.track}
                  </div>
                  <div className="mt-4 space-y-2 text-xs text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3 w-3" /> {p.location}
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-3 w-3" /> Starts {p.starts} ·{" "}
                      {p.duration}
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="h-3 w-3" /> {p.seats} seats ·{" "}
                      {p.applied} applied
                    </div>
                  </div>
                  <div className="mt-4">
                    <div className="mb-1 flex items-center justify-between text-[11px] text-muted-foreground">
                      <span>Application demand</span>
                      <span>{fill}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full gradient-primary"
                        style={{ width: `${fill}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
      </div>
      {!isProgramsLoading && programs.length === 0 && (
        <div className="rounded-2xl border border-dashed border-border/60 py-16 text-center text-sm text-muted-foreground mt-4">
          No programs found.
        </div>
      )}

      {pagination && pagination.last_page > 1 && (
        <div className="mt-6 flex items-center justify-between border-t border-border/60 pt-4">
          <div className="text-sm text-muted-foreground">
            Showing <span className="font-medium text-foreground">{programs.length}</span> of <span className="font-medium text-foreground">{pagination.total}</span> programs
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-8 rounded-lg"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              <ChevronLeft className="h-4 w-4 mr-1" /> Prev
            </Button>
            <div className="text-sm font-medium">
              Page {page} of {pagination.last_page}
            </div>
            <Button
              variant="outline"
              size="sm"
              className="h-8 rounded-lg"
              onClick={() => setPage((p) => Math.min(pagination.last_page, p + 1))}
              disabled={page === pagination.last_page}
            >
              Next <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg rounded-2xl">
          <DialogHeader>
            <DialogTitle>New program</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="progName">Program name</Label>
              <Input
                id="progName"
                className="h-10 rounded-xl"
                placeholder="e.g. Winter '26 AI Track"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="trackName">Track</Label>
                <Input
                  id="trackName"
                  className="h-10 rounded-xl"
                  placeholder="e.g. Frontend Engineering"
                  value={track}
                  onChange={(e) => setTrack(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="locName">Location</Label>
                <Input
                  id="locName"
                  className="h-10 rounded-xl"
                  placeholder="e.g. Remote"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="seatsCount">Seats</Label>
                <Input
                  id="seatsCount"
                  type="number"
                  className="h-10 rounded-xl"
                  value={seats}
                  onChange={(e) => setSeats(Number(e.target.value))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="durStr">Duration</Label>
                <Input
                  id="durStr"
                  className="h-10 rounded-xl"
                  placeholder="8 weeks"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={formStatus} onValueChange={(val) => setFormStatus(val as ProgramStatus)}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              className="rounded-xl"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button
              className="rounded-xl gradient-primary text-primary-foreground border-0"
              onClick={handleCreate}
            >
              Create program
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
