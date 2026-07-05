import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Bell,
  CheckCircle2,
  AlertTriangle,
  Info,
  User,
  MailOpen,
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { PageHeader } from "@/components/admin/PageHeader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { notificationsRepository, Notification } from "@/repositories";

export const Route = createFileRoute("/_authenticated/dashboard/notifications")({
  component: NotificationsPage,
});

const ICON: Record<
  string,
  { icon: React.ComponentType<{ className?: string }>; color: string }
> = {
  success: { icon: CheckCircle2, color: "bg-success/15 text-success" },
  warning: { icon: AlertTriangle, color: "bg-warning/15 text-warning" },
  info: { icon: Info, color: "bg-primary/15 text-primary" },
  user: { icon: User, color: "bg-secondary/20 text-secondary-foreground" },
};

function NotificationsPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState("all");

  // Queries
  const { data: items = [], isLoading } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => notificationsRepository.getNotifications(),
  });

  // Mutations
  const readMutation = useMutation({
    mutationFn: (id: string) => notificationsRepository.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      // Also invalidate layout badge count query if defined there
      queryClient.invalidateQueries({ queryKey: ["applications-stats"] });
    },
  });

  const readAllMutation = useMutation({
    mutationFn: () => notificationsRepository.markAllAsRead(),
    onSuccess: () => {
      toast.success("Marked all as read");
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["applications-stats"] });
    },
  });

  const markAll = () => {
    readAllMutation.mutate();
  };

  const markOne = (id: string) => {
    readMutation.mutate(id);
  };

  const visible = items.filter((i) =>
    tab === "all" ? true : tab === "unread" ? i.unread : !i.unread,
  );

  return (
    <div>
      <PageHeader
        title="Notifications"
        description="Every event that touches your admin console — filtered and searchable."
        icon={Bell}
        actions={
          <Button
            variant="outline"
            className="rounded-xl"
            onClick={markAll}
            disabled={isLoading || items.filter((i) => i.unread).length === 0}
          >
            <MailOpen className="mr-2 h-4 w-4" /> Mark all read
          </Button>
        }
      />

      <Tabs value={tab} onValueChange={setTab} className="mb-4">
        <TabsList className="rounded-xl">
          <TabsTrigger value="all" className="rounded-lg">
            All ({items.length})
          </TabsTrigger>
          <TabsTrigger value="unread" className="rounded-lg">
            Unread ({items.filter((i) => i.unread).length})
          </TabsTrigger>
          <TabsTrigger value="read" className="rounded-lg">
            Read ({items.filter((i) => !i.unread).length})
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="space-y-2">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-20 animate-pulse rounded-2xl bg-muted/20 border border-border/60"
              />
            ))
          : visible.map((n) => {
              const IconComponent = ICON[n.type]?.icon || Info;
              const iconColor =
                ICON[n.type]?.color || "bg-primary/15 text-primary";
              return (
                <div
                  key={n.id}
                  className={`flex items-start gap-3 rounded-2xl border p-4 backdrop-blur-sm transition ${n.unread ? "border-primary/30 bg-primary/5" : "border-border/60 bg-card/60"}`}
                >
                  <div
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${iconColor}`}
                  >
                    <IconComponent className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{n.title}</span>
                      {n.unread && (
                        <Badge
                          variant="secondary"
                          className="h-5 rounded-full px-2 text-[10px]"
                        >
                          NEW
                        </Badge>
                      )}
                    </div>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {n.body}
                    </p>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {n.time}
                    </div>
                  </div>
                  {n.unread && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="rounded-lg text-xs"
                      onClick={() => markOne(n.id)}
                    >
                      Mark read
                    </Button>
                  )}
                </div>
              );
            })}
        {!isLoading && visible.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border/60 py-16 text-center text-sm text-muted-foreground">
            Nothing here.
          </div>
        )}
      </div>
    </div>
  );
}
