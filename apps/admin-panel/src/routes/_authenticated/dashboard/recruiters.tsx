import { useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Users, Plus, Mail, Phone, Building2, Search, Filter, Download } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { PageHeader, StatTile } from "@/components/admin/PageHeader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { toast } from "sonner";
import { recruitersRepository, Recruiter } from "@/repositories";
import { exportToCSV } from "@/lib/export";

function useDebounce<T>(value: T, delay?: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay || 500);
    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}

export const Route = createFileRoute("/_authenticated/dashboard/recruiters")({
  component: RecruitersPage,
});

function RecruitersPage() {
  const queryClient = useQueryClient();

  // Filters state
  const [q, setQ] = useState("");
  const debouncedQ = useDebounce(q, 300);
  const [sortBy, setSortBy] = useState("name");
  const [order, setOrder] = useState("asc");
  const [focus, setFocus] = useState("all");
  const [page, setPage] = useState(1);
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const limit = 15;

  // Queries
  const { data: recruitersData, isLoading: isRecruitersLoading } = useQuery({
    queryKey: ["recruiters", { q: debouncedQ, sortBy, order, focus, page, limit }],
    queryFn: () => recruitersRepository.getRecruiters({
      q: debouncedQ,
      sortBy,
      order,
      focus: focus === "all" ? undefined : focus,
      page,
      limit,
    }),
  });

  const { data: stats, isLoading: isStatsLoading } = useQuery({
    queryKey: ["recruiters-stats"],
    queryFn: () => recruitersRepository.getRecruitersStats(),
  });

  // Extract paginated data
  const recruiters = recruitersData?.data || [];
  const totalPages = recruitersData?.last_page || 1;

  // Mutations
  const inviteMutation = useMutation({
    mutationFn: (newRecruiter: Omit<Recruiter, "id" | "assigned" | "hired">) =>
      recruitersRepository.inviteRecruiter(newRecruiter),
    onSuccess: () => {
      toast.success("Invite sent");
      setIsInviteOpen(false);
      queryClient.invalidateQueries({ queryKey: ["recruiters"] });
      queryClient.invalidateQueries({ queryKey: ["recruiters-stats"] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to send invitation");
    },
  });

  const handleInviteSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    inviteMutation.mutate({
      name: formData.get("name") as string,
      company: formData.get("company") as string,
      email: formData.get("email") as string,
      phone: formData.get("phone") as string,
      focus: formData.get("focus") as string,
    });
  };

  const handleExport = async () => {
    try {
      const res = await recruitersRepository.getRecruiters({
        limit: "all",
        q: query,
        sortBy,
        order,
      });
      if (res.data.length === 0) {
        toast.error("No data to export.");
        return;
      }
      const exportData = res.data.map((r: any) => ({
        ID: r.id,
        Name: r.name,
        Company: r.company,
        Email: r.email,
        Phone: r.phone,
        Focus: r.focus,
        Assigned: r.assigned,
        Hired: r.hired,
      }));
      exportToCSV(exportData, "recruiters_export.csv");
      toast.success("Exported CSV successfully");
    } catch (e) {
      toast.error("Failed to export data");
    }
  };

  return (
    <div>
      <PageHeader
        title="Recruiters"
        description="Manage recruiter accounts, assignments, and hiring performance."
        icon={Users}
        actions={
          <Dialog open={isInviteOpen} onOpenChange={setIsInviteOpen}>
            <DialogTrigger asChild>
              <Button className="rounded-xl gradient-primary text-primary-foreground border-0">
                <Plus className="mr-2 h-4 w-4" /> Invite recruiter
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Invite recruiter</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleInviteSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input id="name" name="name" required placeholder="John Doe" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="company">Company</Label>
                  <Input id="company" name="company" required placeholder="Acme Corp" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" name="email" type="email" required placeholder="john@example.com" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" name="phone" required placeholder="+1 234 567 890" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="focus">Focus</Label>
                  <Select name="focus" defaultValue="General Track">
                    <SelectTrigger>
                      <SelectValue placeholder="Select focus" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="General Track">General Track</SelectItem>
                      <SelectItem value="Frontend">Frontend</SelectItem>
                      <SelectItem value="Backend">Backend</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex justify-end gap-2 pt-4">
                  <Button type="button" variant="outline" onClick={() => setIsInviteOpen(false)}>Cancel</Button>
                  <Button type="submit" disabled={inviteMutation.isPending}>
                    {inviteMutation.isPending ? "Sending..." : "Send Invite"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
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
              label="Active recruiters"
              value={stats?.active || 0}
              icon={Users}
              delta="On the platform"
            />
            <StatTile
              label="Candidates assigned"
              value={stats?.assigned || 0}
              icon={Users}
              delta="This cycle"
            />
            <StatTile
              label="Hires closed"
              value={stats?.hired || 0}
              icon={Users}
              delta="This season"
            />
            <StatTile
              label="Avg conversion"
              value={stats?.avgConversion || "0%"}
              icon={Users}
              delta="Assigned → hired"
            />
          </>
        )}
      </div>

      <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex w-full flex-1 items-center gap-2 sm:w-auto">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search recruiters..."
              className="w-full bg-card/50 pl-9"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="shrink-0 bg-card/50">
                <Filter className="mr-2 h-4 w-4" /> Advanced filters
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80" align="start">
              <div className="grid gap-4">
                <div className="space-y-2">
                  <h4 className="font-medium leading-none">Filters</h4>
                  <p className="text-sm text-muted-foreground">
                    Refine the recruiter list.
                  </p>
                </div>
                <div className="grid gap-2">
                  <div className="grid grid-cols-3 items-center gap-4">
                    <Label htmlFor="focus">Focus</Label>
                    <Select
                      value={focus}
                      onValueChange={(val) => {
                        setFocus(val);
                        setPage(1);
                      }}
                    >
                      <SelectTrigger className="col-span-2 h-8">
                        <SelectValue placeholder="All" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                        <SelectItem value="General Track">General Track</SelectItem>
                        <SelectItem value="Frontend">Frontend</SelectItem>
                        <SelectItem value="Backend">Backend</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-3 items-center gap-4">
                    <Label htmlFor="sortBy">Sort By</Label>
                    <Select
                      value={sortBy}
                      onValueChange={(val) => {
                        setSortBy(val);
                        setPage(1);
                      }}
                    >
                      <SelectTrigger className="col-span-2 h-8">
                        <SelectValue placeholder="Name" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="name">Name</SelectItem>
                        <SelectItem value="company">Company</SelectItem>
                        <SelectItem value="assigned">Assigned</SelectItem>
                        <SelectItem value="hired">Hired</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-3 items-center gap-4">
                    <Label htmlFor="order">Order</Label>
                    <Select
                      value={order}
                      onValueChange={(val) => {
                        setOrder(val);
                        setPage(1);
                      }}
                    >
                      <SelectTrigger className="col-span-2 h-8">
                        <SelectValue placeholder="Ascending" />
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
        </div>
        <Button variant="outline" className="shrink-0 bg-card/50" onClick={handleExport}>
          <Download className="mr-2 h-4 w-4" /> Export CSV
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {isRecruitersLoading
          ? Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-44 animate-pulse rounded-2xl bg-muted/20 border border-border/60"
              />
            ))
          : recruiters.map((r: any) => {
              const rate =
                r.assigned > 0 ? Math.round((r.hired / r.assigned) * 100) : 0;
              return (
                <div
                  key={r.id}
                  className="rounded-2xl border border-border/60 bg-card/60 p-5 backdrop-blur-sm transition hover:border-primary/40"
                >
                  <div className="flex items-start gap-3">
                    <Avatar className="h-12 w-12">
                      <AvatarFallback className="bg-primary/15 text-primary">
                        {r.name
                          .split(" ")
                          .map((n: string) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="font-medium">{r.name}</div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Building2 className="h-3 w-3" /> {r.company}
                      </div>
                    </div>
                    <Badge variant="secondary" className="rounded-full">
                      {r.focus}
                    </Badge>
                  </div>
                  <div className="mt-4 space-y-2 text-xs text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Mail className="h-3 w-3" /> {r.email}
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-3 w-3" /> {r.phone}
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2 border-t border-border/60 pt-4 text-center">
                    <div>
                      <div className="font-display text-lg font-semibold">
                        {r.assigned}
                      </div>
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                        Assigned
                      </div>
                    </div>
                    <div>
                      <div className="font-display text-lg font-semibold text-success">
                        {r.hired}
                      </div>
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                        Hired
                      </div>
                    </div>
                    <div>
                      <div className="font-display text-lg font-semibold text-primary">
                        {rate}%
                      </div>
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                        Rate
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
      </div>
      {!isRecruitersLoading && recruiters.length === 0 && (
        <div className="rounded-2xl border border-dashed border-border/60 py-16 text-center text-sm text-muted-foreground">
          No recruiters found.
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-8">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className={page === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                />
              </PaginationItem>
              {Array.from({ length: totalPages }).map((_, i) => {
                const pageNum = i + 1;
                // Show first, last, and pages around current
                if (
                  pageNum === 1 ||
                  pageNum === totalPages ||
                  (pageNum >= page - 1 && pageNum <= page + 1)
                ) {
                  return (
                    <PaginationItem key={pageNum}>
                      <PaginationLink
                        onClick={() => setPage(pageNum)}
                        isActive={page === pageNum}
                        className="cursor-pointer"
                      >
                        {pageNum}
                      </PaginationLink>
                    </PaginationItem>
                  );
                }
                if (pageNum === page - 2 || pageNum === page + 2) {
                  return (
                    <PaginationItem key={pageNum}>
                      <PaginationEllipsis />
                    </PaginationItem>
                  );
                }
                return null;
              })}
              <PaginationItem>
                <PaginationNext
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className={page === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </div>
  );
}
