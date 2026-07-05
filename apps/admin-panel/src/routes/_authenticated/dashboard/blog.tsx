import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { Newspaper, Plus, Search, Eye, Edit3, Trash2, Filter, Download } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { PageHeader, StatTile } from "@/components/admin/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { blogRepository, BlogPost } from "@/repositories";
import { exportToCSV } from "@/lib/export";

export const Route = createFileRoute("/_authenticated/dashboard/blog")({
  component: BlogPage,
});

function BlogPage() {
  const queryClient = useQueryClient();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(15);
  const [sortBy, setSortBy] = useState("id");
  const [order, setOrder] = useState("desc");

  // Form states
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState("");
  const [postStatus, setPostStatus] = useState("draft");
  const [image, setImage] = useState("");

  const queryParams = useMemo(() => {
    const p: any = { page, limit, sortBy, order };
    if (query) p.q = query;
    if (status && status !== "all") p.status = status;
    return p;
  }, [page, limit, query, status, sortBy, order]);

  // Queries
  const { data: postsData, isLoading: isPostsLoading } = useQuery({
    queryKey: ["blog-posts", queryParams],
    queryFn: () => blogRepository.getPosts(queryParams),
  });

  const posts: BlogPost[] = postsData?.data || [];
  const current_page = postsData?.current_page || 1;
  const last_page = postsData?.last_page || 1;

  const { data: stats, isLoading: isStatsLoading } = useQuery({
    queryKey: ["blog-stats"],
    queryFn: () => blogRepository.getBlogStats(),
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: (newPost: Omit<BlogPost, "id" | "views" | "date">) =>
      blogRepository.createPost(newPost),
    onSuccess: () => {
      toast.success("Post created");
      queryClient.invalidateQueries({ queryKey: ["blog-posts"] });
      queryClient.invalidateQueries({ queryKey: ["blog-stats"] });
      setOpen(false);
      setTitle("");
      setAuthor("");
      setCategory("");
      setPostStatus("draft");
      setImage("");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to create post");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => blogRepository.deletePost(id),
    onSuccess: () => {
      toast.success("Post deleted");
      queryClient.invalidateQueries({ queryKey: ["blog-posts"] });
      queryClient.invalidateQueries({ queryKey: ["blog-stats"] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to delete post");
    },
  });

  const handleCreate = () => {
    if (!title.trim() || !author.trim() || !category.trim()) {
      toast.error("Please fill in all required fields.");
      return;
    }
    createMutation.mutate({
      title,
      author,
      category,
      status: postStatus,
      image: image || undefined,
    });
  };

  const handleDelete = (id: string) => {
    deleteMutation.mutate(id);
  };

  const handleExport = async () => {
    try {
      const res = await blogRepository.getPosts({
        limit: "all",
        q: query || undefined,
        status: status !== "all" ? status : undefined,
        sortBy,
        order,
      });
      exportToCSV(res.data, "blog_export.csv");
      toast.success("Exported CSV successfully");
    } catch (e) {
      toast.error("Failed to export data");
    }
  };

  return (
    <div>
      <PageHeader
        title="Blog & News"
        description="Write, schedule, and publish content from the Algo Union editorial team."
        icon={Newspaper}
        actions={
          <Button
            className="rounded-xl gradient-primary text-primary-foreground border-0"
            onClick={() => setOpen(true)}
          >
            <Plus className="mr-2 h-4 w-4" /> New post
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
              label="Total posts"
              value={stats?.total || 0}
              icon={Newspaper}
              delta="All time"
            />
            <StatTile
              label="Published"
              value={stats?.published || 0}
              icon={Eye}
              delta="Live on site"
            />
            <StatTile
              label="Drafts"
              value={stats?.drafts || 0}
              icon={Edit3}
              delta="In progress"
            />
            <StatTile
              label="Monthly views"
              value={(stats?.views || 0).toLocaleString()}
              icon={Eye}
              delta="Across all posts"
            />
          </>
        )}
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search posts..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-xl pl-9"
          />
        </div>
        <div className="flex items-center gap-3">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="h-10 rounded-xl">
                <Filter className="mr-2 h-4 w-4" /> Filters
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 rounded-xl p-4" align="end">
              <div className="grid gap-4">
                <div className="space-y-2">
                  <h4 className="font-medium leading-none">Advanced Filters</h4>
                  <p className="text-sm text-muted-foreground">
                    Refine the blog posts list
                  </p>
                </div>
                <div className="grid gap-3">
                  <div className="grid gap-1.5">
                    <Label htmlFor="status">Status</Label>
                    <Select
                      value={status}
                      onValueChange={(val) => {
                        setStatus(val);
                        setPage(1);
                      }}
                    >
                      <SelectTrigger id="status" className="h-9">
                        <SelectValue placeholder="All Statuses" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Statuses</SelectItem>
                        <SelectItem value="published">Published</SelectItem>
                        <SelectItem value="draft">Draft</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-1.5">
                    <Label htmlFor="sort">Sort by</Label>
                    <Select value={sortBy} onValueChange={setSortBy}>
                      <SelectTrigger id="sort" className="h-9">
                        <SelectValue placeholder="Sort By" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="id">ID</SelectItem>
                        <SelectItem value="title">Title</SelectItem>
                        <SelectItem value="views">Views</SelectItem>
                        <SelectItem value="date">Date</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-1.5">
                    <Label htmlFor="order">Order</Label>
                    <Select value={order} onValueChange={setOrder}>
                      <SelectTrigger id="order" className="h-9">
                        <SelectValue placeholder="Order" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="asc">Ascending</SelectItem>
                        <SelectItem value="desc">Descending</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    setStatus("all");
                    setQuery("");
                    setSortBy("id");
                    setOrder("desc");
                    setPage(1);
                  }}
                >
                  Reset filters
                </Button>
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

      <div className="space-y-3">
        {isPostsLoading
          ? Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-20 animate-pulse rounded-2xl bg-muted/20 border border-border/60"
              />
            ))
          : posts.map((p) => (
              <div
                key={p.id}
                className="flex flex-col gap-4 rounded-2xl border border-border/60 bg-card/60 p-5 backdrop-blur-sm transition hover:border-primary/40 sm:flex-row sm:items-center"
              >
                <div className="grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 text-primary">
                  <Newspaper className="h-6 w-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="truncate font-medium">{p.title}</h3>
                    <Badge
                      variant="outline"
                      className={`rounded-full ${p.status === "published" ? "border-success/30 bg-success/15 text-success" : "border-warning/30 bg-warning/15 text-warning"}`}
                    >
                      {p.status}
                    </Badge>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    <span>By {p.author}</span>
                    <span>·</span>
                    <span>{p.category}</span>
                    <span>·</span>
                    <span>{p.date}</span>
                    {p.status === "published" && (
                      <>
                        <span>·</span>
                        <span className="flex items-center gap-1">
                          <Eye className="h-3 w-3" /> {p.views.toLocaleString()}
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 rounded-lg p-0"
                  >
                    <Edit3 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 rounded-lg p-0 text-destructive"
                    onClick={() => handleDelete(p.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
        {!isPostsLoading && posts.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border/60 py-16 text-center text-sm text-muted-foreground">
            No posts found.
          </div>
        )}
      </div>

      {!isPostsLoading && last_page > 1 && (
        <div className="mt-6">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    setPage((p) => Math.max(1, p - 1));
                  }}
                  className={page === 1 ? "pointer-events-none opacity-50" : ""}
                />
              </PaginationItem>
              {Array.from({ length: last_page }).map((_, i) => (
                <PaginationItem key={i}>
                  <PaginationLink
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      setPage(i + 1);
                    }}
                    isActive={page === i + 1}
                  >
                    {i + 1}
                  </PaginationLink>
                </PaginationItem>
              ))}
              <PaginationItem>
                <PaginationNext
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    setPage((p) => Math.min(last_page, p + 1));
                  }}
                  className={
                    page === last_page ? "pointer-events-none opacity-50" : ""
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[425px] rounded-2xl">
          <DialogHeader>
            <DialogTitle>Create New Post</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Post title"
                className="rounded-xl"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="author">Author *</Label>
              <Input
                id="author"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Author name"
                className="rounded-xl"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="category">Category *</Label>
              <Input
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. News, Engineering"
                className="rounded-xl"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="image">Image URL</Label>
              <Input
                id="image"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://..."
                className="rounded-xl"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="postStatus">Status</Label>
              <Select value={postStatus} onValueChange={setPostStatus}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreate}
              className="rounded-xl gradient-primary border-0"
              disabled={createMutation.isPending}
            >
              {createMutation.isPending ? "Creating..." : "Create Post"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
