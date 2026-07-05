import { createFileRoute } from "@tanstack/react-router";
import { ShieldCheck, Check, Lock } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { PageHeader } from "@/components/admin/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { rolesRepository } from "@/repositories";

export const Route = createFileRoute("/_authenticated/dashboard/roles")({
  component: RolesPage,
});

function RolesPage() {
  const queryClient = useQueryClient();

  // Queries
  const { data: roles = [], isLoading: isRolesLoading } = useQuery({
    queryKey: ["roles"],
    queryFn: () => rolesRepository.getRoles(),
  });

  const { data: permissions = [], isLoading: isPermsLoading } = useQuery({
    queryKey: ["permissions"],
    queryFn: () => rolesRepository.getPermissions(),
  });

  const { data: matrix = {}, isLoading: isMatrixLoading } = useQuery({
    queryKey: ["roles-matrix"],
    queryFn: () => rolesRepository.getMatrix(),
  });

  // Mutations
  const updateMutation = useMutation({
    mutationFn: ({
      role,
      perm,
      enabled,
    }: {
      role: string;
      perm: string;
      enabled: boolean;
    }) => rolesRepository.updatePermission(role, perm, enabled),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["roles-matrix"] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to update permission");
    },
  });

  const toggle = (role: string, perm: string, current: boolean) => {
    if (role === "super_admin") return;
    updateMutation.mutate({ role, perm, enabled: !current });
  };

  const isLoading = isRolesLoading || isPermsLoading || isMatrixLoading;

  return (
    <div>
      <PageHeader
        title="Roles & Permissions"
        description="Fine-grained control over what each role can access and act on."
        icon={ShieldCheck}
        actions={
          <Badge variant="secondary" className="rounded-full">
            RBAC · enforced server-side
          </Badge>
        }
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {isRolesLoading
          ? Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl bg-muted/20 border border-border/60"
              />
            ))
          : roles.map((r) => (
              <div
                key={r.key}
                className="rounded-2xl border border-border/60 bg-card/60 p-4 backdrop-blur-sm"
              >
                <div className="flex items-center justify-between">
                  <Badge
                    variant="outline"
                    className={`rounded-full border ${r.color}`}
                  >
                    {r.label}
                  </Badge>
                  {r.locked && (
                    <Lock className="h-3.5 w-3.5 text-muted-foreground" />
                  )}
                </div>
                <p className="mt-2 text-xs text-muted-foreground">{r.desc}</p>
              </div>
            ))}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border/60 bg-card/60 backdrop-blur-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border/60 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
              <th className="p-4">Permission</th>
              {roles.map((r) => (
                <th key={r.key} className="p-4 text-center">
                  {r.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading
              ? Array.from({ length: 5 }).map((_, i) => (
                  <tr
                    key={i}
                    className="border-b border-border/40 animate-pulse"
                  >
                    <td colSpan={roles.length + 1} className="p-4">
                      <div className="h-6 rounded bg-muted/20" />
                    </td>
                  </tr>
                ))
              : permissions.map((p) => (
                  <tr
                    key={p.key}
                    className="border-b border-border/40 last:border-0 hover:bg-muted/20"
                  >
                    <td className="p-4 font-medium">{p.label}</td>
                    {roles.map((r) => {
                      const roleMatrix = matrix[r.key] || {};
                      const isChecked = !!roleMatrix[p.key];
                      return (
                        <td key={r.key} className="p-4 text-center">
                          {r.key === "super_admin" ? (
                            <Check className="mx-auto h-4 w-4 text-success" />
                          ) : (
                            <Switch
                              checked={isChecked}
                              onCheckedChange={() =>
                                toggle(r.key, p.key, isChecked)
                              }
                            />
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
