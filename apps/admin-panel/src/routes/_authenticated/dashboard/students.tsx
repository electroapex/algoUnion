import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  GraduationCap,
  Search,
  Plus,
  Mail,
  Download,
  SlidersHorizontal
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { studentsRepository, Student } from "@/repositories";
import { exportToCSV } from "@/lib/export";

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
  const [status, setStatus] = useState("all");
  const [sortBy, setSortBy] = useState("name");
  const [order, setOrder] = useState("asc");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(15);
  const [view, setView] = useState<"grid" | "table">("grid");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newStudent, setNewStudent] = useState({
    name: "",
    email: "",
    university: "",
    degree: "",
    batch: "",
    status: "active" as "active" | "graduated" | "on-hold",
    cgpa: "",
    skills: "",
  });

  // Queries
  const { data: studentsData, isLoading: isStudentsLoading } = useQuery({
    queryKey: ["students", page, limit, query, uni, status, sortBy, order],
    queryFn: () => studentsRepository.getStudents({
      page,
      limit,
      q: query || undefined,
      university: uni !== "all" ? uni : undefined,
      status: status !== "all" ? status : undefined,
      sortBy: sortBy !== "name" ? sortBy : undefined,
      order: order !== "asc" ? order : undefined,
    }),
  });

  const students = studentsData?.data || [];
  const pagination = studentsData ? {
    current_page: studentsData.current_page,
    last_page: studentsData.last_page,
    total: studentsData.total,
  } : null;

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
      setIsDialogOpen(false);
      setNewStudent({
        name: "",
        email: "",
        university: "",
        degree: "",
        batch: "",
        status: "active",
        cgpa: "",
        skills: "",
      });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to add student");
    },
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudent.name || !newStudent.email || !newStudent.university) {
      toast.error("Please fill in the required fields (Name, Email, University).");
      return;
    }
    createMutation.mutate({
      name: newStudent.name,
      email: newStudent.email,
      university: newStudent.university,
      degree: newStudent.degree,
      batch: newStudent.batch,
      status: newStudent.status,
      cgpa: parseFloat(newStudent.cgpa) || 0,
      skills: newStudent.skills.split(",").map(s => s.trim()).filter(Boolean),
    });
  };

  const handleExportCsv = async () => {
    try {
      const res = await studentsRepository.getStudents({
        limit: "all",
        q: query,
        status: status !== "all" ? status : undefined,
        sortBy,
        order,
      });
      exportToCSV(res.data, "students_export.csv");
      toast.success("Exported CSV successfully");
    } catch (e) {
      toast.error("Failed to export data");
    }
  };

  return (
    <div>
      <PageHeader
        title="Students"
        description="Directory of every student in the Algo Union talent pool."
        icon={GraduationCap}
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              className="h-9 rounded-xl border-border/60"
              onClick={handleExportCsv}
            >
              <Download className="mr-2 h-4 w-4" /> Export CSV
            </Button>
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
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="rounded-xl gradient-primary text-primary-foreground border-0">
                  <Plus className="mr-2 h-4 w-4" /> Add student
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <form onSubmit={handleAddSubmit}>
                  <DialogHeader>
                    <DialogTitle>Add Student</DialogTitle>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="name" className="text-right">Name</Label>
                      <Input
                        id="name"
                        value={newStudent.name}
                        onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                        className="col-span-3"
                        required
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="email" className="text-right">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={newStudent.email}
                        onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })}
                        className="col-span-3"
                        required
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="university" className="text-right">University</Label>
                      <Input
                        id="university"
                        value={newStudent.university}
                        onChange={(e) => setNewStudent({ ...newStudent, university: e.target.value })}
                        className="col-span-3"
                        required
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="degree" className="text-right">Degree</Label>
                      <Input
                        id="degree"
                        value={newStudent.degree}
                        onChange={(e) => setNewStudent({ ...newStudent, degree: e.target.value })}
                        className="col-span-3"
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="batch" className="text-right">Batch</Label>
                      <Input
                        id="batch"
                        value={newStudent.batch}
                        onChange={(e) => setNewStudent({ ...newStudent, batch: e.target.value })}
                        className="col-span-3"
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="status" className="text-right">Status</Label>
                      <div className="col-span-3">
                        <Select
                          value={newStudent.status}
                          onValueChange={(val: any) => setNewStudent({ ...newStudent, status: val })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="active">Active</SelectItem>
                            <SelectItem value="graduated">Graduated</SelectItem>
                            <SelectItem value="on-hold">On Hold</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="cgpa" className="text-right">CGPA</Label>
                      <Input
                        id="cgpa"
                        type="number"
                        step="0.01"
                        value={newStudent.cgpa}
                        onChange={(e) => setNewStudent({ ...newStudent, cgpa: e.target.value })}
                        className="col-span-3"
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="skills" className="text-right">Skills</Label>
                      <Input
                        id="skills"
                        value={newStudent.skills}
                        onChange={(e) => setNewStudent({ ...newStudent, skills: e.target.value })}
                        placeholder="React, TypeScript..."
                        className="col-span-3"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="submit" disabled={createMutation.isPending}>
                      Save changes
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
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
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-xl pl-9"
          />
        </div>
        <Select value={uni} onValueChange={(val) => { setUni(val); setPage(1); }}>
          <SelectTrigger className="h-10 w-full rounded-xl sm:w-[220px]">
            <SelectValue placeholder="University" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All universities</SelectItem>
            <SelectItem value="NUST">NUST</SelectItem>
            <SelectItem value="FAST">FAST</SelectItem>
            <SelectItem value="LUMS">LUMS</SelectItem>
            <SelectItem value="GIKI">GIKI</SelectItem>
          </SelectContent>
        </Select>

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="h-10 rounded-xl border-border/60">
              <SlidersHorizontal className="mr-2 h-4 w-4" /> Filters
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80 rounded-2xl p-4" align="end">
            <div className="space-y-4">
              <h4 className="font-medium">Advanced Filters</h4>
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Status</label>
                <Select value={status} onValueChange={(v) => { setStatus(v); setPage(1); }}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Select Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Any Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="graduated">Graduated</SelectItem>
                    <SelectItem value="on-hold">On Hold</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Sort By</label>
                <Select value={sortBy} onValueChange={(v) => { setSortBy(v); setPage(1); }}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="name">Name</SelectItem>
                    <SelectItem value="cgpa">CGPA</SelectItem>
                    <SelectItem value="created_at">Date Added</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Order</label>
                <Select value={order} onValueChange={(v) => { setOrder(v); setPage(1); }}>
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
          </PopoverContent>
        </Popover>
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
          {students.map((s: Student) => (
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
                  className={`rounded-full border ${STATUS_STYLES[s.status] || ''}`}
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
                {(typeof s.skills === "string"
                  ? s.skills.split(",")
                  : Array.isArray(s.skills)
                    ? s.skills
                    : []
                ).map((k, i) => (
                  <Badge
                    key={`${k}-${i}`}
                    variant="secondary"
                    className="rounded-full text-[10px]"
                  >
                    {typeof k === "string" ? k.trim() : k}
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
              {students.map((s: Student) => (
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
                      className={`rounded-full border ${STATUS_STYLES[s.status] || ''}`}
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
      {!isStudentsLoading && students.length === 0 && (
        <div className="rounded-2xl border border-dashed border-border/60 py-16 text-center text-sm text-muted-foreground mt-4">
          No students found.
        </div>
      )}

      {/* Pagination Controls */}
      {pagination && students.length > 0 && (
        <div className="mt-6 flex items-center justify-between px-2">
          <div className="text-sm text-muted-foreground">
            Showing page <span className="font-medium text-foreground">{pagination.current_page}</span> of{" "}
            <span className="font-medium text-foreground">{pagination.last_page}</span>{" "}
            ({pagination.total} total)
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              className="h-8 rounded-lg"
              disabled={page <= 1 || isStudentsLoading}
              onClick={() => setPage(p => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-8 rounded-lg"
              disabled={page >= pagination.last_page || isStudentsLoading}
              onClick={() => setPage(p => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
