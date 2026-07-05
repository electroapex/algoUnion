import { createFileRoute } from "@tanstack/react-router";
import { Users, Plus, Mail, Phone, Building2 } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { PageHeader, StatTile } from "@/components/admin/PageHeader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "sonner";
import { recruitersRepository, Recruiter } from "@/repositories";

export const Route = createFileRoute("/_authenticated/dashboard/recruiters")({
  component: RecruitersPage,
});

function RecruitersPage() {
  const queryClient = useQueryClient();

  // Queries
  const { data: recruiters = [], isLoading: isRecruitersLoading } = useQuery({
    queryKey: ["recruiters"],
    queryFn: () => recruitersRepository.getRecruiters(),
  });

  const { data: stats, isLoading: isStatsLoading } = useQuery({
    queryKey: ["recruiters-stats"],
    queryFn: () => recruitersRepository.getRecruitersStats(),
  });

  // Mutations
  const inviteMutation = useMutation({
    mutationFn: (newRecruiter: Omit<Recruiter, "id" | "assigned" | "hired">) =>
      recruitersRepository.inviteRecruiter(newRecruiter),
    onSuccess: () => {
      toast.success("Invite sent");
      queryClient.invalidateQueries({ queryKey: ["recruiters"] });
      queryClient.invalidateQueries({ queryKey: ["recruiters-stats"] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to send invitation");
    },
  });

  const handleInviteMock = () => {
    inviteMutation.mutate({
      name: `New Recruiter #${recruiters.length + 1}`,
      company: "Algo Union",
      email: `recruiter.${recruiters.length + 1}@algounion.com`,
      phone: "+92 300 0000000",
      focus: "General Track",
    });
  };

  return (
    <div>
      <PageHeader
        title="Recruiters"
        description="Manage recruiter accounts, assignments, and hiring performance."
        icon={Users}
        actions={
          <Button
            className="rounded-xl gradient-primary text-primary-foreground border-0"
            onClick={handleInviteMock}
          >
            <Plus className="mr-2 h-4 w-4" /> Invite recruiter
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

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {isRecruitersLoading
          ? Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-44 animate-pulse rounded-2xl bg-muted/20 border border-border/60"
              />
            ))
          : recruiters.map((r) => {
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
                          .map((n) => n[0])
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
    </div>
  );
}
