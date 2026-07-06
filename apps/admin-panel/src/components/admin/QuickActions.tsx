import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Zap, UserPlus, FileText, CalendarPlus, Briefcase } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";

export function QuickActions() {
  const navigate = useNavigate();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          aria-label="Quick actions"
          className="relative grid h-10 w-10 place-items-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <Zap className="h-4 w-4" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 rounded-xl">
        <DropdownMenuLabel className="text-xs font-semibold">Quick Actions</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => navigate({ to: "/dashboard/applications" })}>
          <FileText className="mr-2 h-4 w-4" /> New Application
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate({ to: "/dashboard/students" })}>
          <UserPlus className="mr-2 h-4 w-4" /> Add Student
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate({ to: "/dashboard/interviews" })}>
          <CalendarPlus className="mr-2 h-4 w-4" /> Schedule Interview
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => navigate({ to: "/dashboard/programs" })}>
          <Briefcase className="mr-2 h-4 w-4" /> Create Program
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
