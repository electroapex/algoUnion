import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  GraduationCap,
  Search,
  Plus,
  Mail,
} from "lucide-react";

const Github = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

const Linkedin = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" rx="1" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);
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
import { toast } from "sonner";
import { studentsRepository, Student } from "@/repositories";

export const Route = createFileRoute("/_authenticated/dashboard/students")({
  component: StudentsPage,
});

const STATUS_STYLES: Record<string, string> = {
  active: "bg-success/15 text-success border-success/30",
  graduated: "bg-primary/15 text-primary border-primary/30",
  "on-hold": "bg-warning/15 text-warning border-warning/30",
};

function StudentsPage() {
  const queryClient = useQueryClient();
  const [query, setQuery] = useState("");
  const [uni, setUni] = useState("all");
  const [view, setView] = useState<"grid" | "table">("grid");

  // Queries
  const { data: students = [], isLoading: isStudentsLoading } = useQuery({
    queryKey: ["students"],
    queryFn: () => studentsRepository.getStudents(),
  });

  const { data: stats, isLoading: isStatsLoading } = useQuery({
    queryKey: ["students-stats"],
    queryFn: () => studentsRepository.getStudentsStats(),
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: (newStudent: Omit<Student, "id">) =>
      studentsRepository.createStudent(newStudent),
    onSuccess: () => {
      toast.success("Student added");
      queryClient.invalidateQueries({ queryKey: ["students"] });
      queryClient.invalidateQueries({ queryKey: ["students-stats"] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to add student");
    },
  });

  const handleAddMock = () => {
    // Interactive trigger for mock additions
    createMutation.mutate({
      name: `New Talent #${students.length + 1}`,
      email: `talent.${students.length + 1}@example.com`,
      university: "NUST",
      degree: "BSCS",
      batch: "2024",
      status: "active",
      cgpa: 3.7,
      skills: ["React", "TypeScript"],
    });
  };

  const filtered = useMemo(() => {
    return students.filter((s) => {
      const q = query.toLowerCase();
      if (q && !`${s.name} ${s.email}`.toLowerCase().includes(q)) return false;
      if (uni !== "all" && s.university !== uni) return false;
      return true;
    });
  }, [students, query, uni]);

  const unis = useMemo(() => {
    return Array.from(new Set(students.map((s) => s.university)));
  }, [students]);

  return (
    <div>
      <PageHeader
        title="Students"
        description="Directory of every student in the Algo Union talent pool."
        icon={GraduationCap}
        actions={
          <>
            <div className="flex items-center rounded-xl border border-border/60 p-1">
              <Button
                size="sm"
                variant={view === "grid" ? "secondary" : "ghost"}
                className="h-7 rounded-lg"
                onClick={() => setView("grid")}
              >
                Grid
              </Button>
              <Button
                size="sm"
                variant={view === "table" ? "secondary" : "ghost"}
                className="h-7 rounded-lg"
                onClick={() => setView("table")}
              >
                Table
              </Button>
            </div>
            <Button
              className="rounded-xl gradient-primary text-primary-foreground border-0"
              onClick={handleAddMock}
            >
              <Plus className="mr-2 h-4 w-4" /> Add student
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
              label="Total students"
              value={stats?.total || 0}
              icon={GraduationCap}
              delta="Across all universities"
            />
            <StatTile
              label="Active"
              value={stats?.active || 0}
              icon={GraduationCap}
              delta="Currently enrolled"
            />
            <StatTile
              label="Graduated"
              value={stats?.graduated || 0}
              icon={GraduationCap}
              delta="Alumni network"
            />
            <StatTile
              label="Avg CGPA"
              value={stats?.avgCgpa ? stats.avgCgpa.toFixed(2) : "0.00"}
              icon={GraduationCap}
              delta="Across pool"
            />
          </>
        )}
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search students..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-10 rounded-xl pl-9"
          />
        </div>
        <Select value={uni} onValueChange={setUni}>
          <SelectTrigger className="h-10 w-full rounded-xl sm:w-[220px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All universities</SelectItem>
            {unis.map((u) => (
              <SelectItem key={u} value={u}>
                {u}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isStudentsLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-56 animate-pulse rounded-2xl bg-muted/20 border border-border/60"
            />
          ))}
        </div>
      ) : view === "grid" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((s) => (
            <div
              key={s.id}
              className="rounded-2xl border border-border/60 bg-card/60 p-5 backdrop-blur-sm transition hover:border-primary/40 hover:shadow-lg"
            >
              <div className="flex items-start justify-between">
                <Avatar className="h-12 w-12">
                  <AvatarFallback className="bg-primary/15 text-primary">
                    {s.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                <Badge
                  variant="outline"
                  className={`rounded-full border ${STATUS_STYLES[s.status]}`}
                >
                  {s.status}
                </Badge>
              </div>
              <div className="mt-4">
                <div className="font-medium">{s.name}</div>
                <div className="text-xs text-muted-foreground">{s.email}</div>
              </div>
              <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                <div>
                  {s.university} · {s.degree}
                </div>
                <div>
                  Batch {s.batch} · CGPA {s.cgpa}
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1">
                {s.skills.map((k) => (
                  <Badge
                    key={k}
                    variant="secondary"
                    className="rounded-full text-[10px]"
                  >
                    {k}
                  </Badge>
                ))}
              </div>
              <div className="mt-4 flex items-center gap-1 border-t border-border/60 pt-3">
                <Button variant="ghost" size="sm" className="h-8 rounded-lg">
                  <Mail className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" className="h-8 rounded-lg">
                  <Github className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" className="h-8 rounded-lg">
                  <Linkedin className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="ml-auto h-8 rounded-lg text-xs"
                >
                  View profile
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border/60 bg-card/60 backdrop-blur-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/60 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                <th className="p-4">Student</th>
                <th className="p-4">University</th>
                <th className="p-4">Batch</th>
                <th className="p-4">CGPA</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr
                  key={s.id}
                  className="border-b border-border/40 last:border-0 hover:bg-muted/30"
                >
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="bg-primary/15 text-primary text-xs">
                          {s.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{s.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {s.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-muted-foreground">
                    {s.university} · {s.degree}
                  </td>
                  <td className="p-4 text-muted-foreground">{s.batch}</td>
                  <td className="p-4 font-medium">{s.cgpa}</td>
                  <td className="p-4">
                    <Badge
                      variant="outline"
                      className={`rounded-full border ${STATUS_STYLES[s.status]}`}
                    >
                      {s.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!isStudentsLoading && filtered.length === 0 && (
        <div className="rounded-2xl border border-dashed border-border/60 py-16 text-center text-sm text-muted-foreground mt-4">
          No students found.
        </div>
      )}
    </div>
  );
}
