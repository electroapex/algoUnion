import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Newspaper, Plus, Search, Eye, Edit3, Trash2 } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { PageHeader, StatTile } from "@/components/admin/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { blogRepository, BlogPost } from "@/repositories";

export const Route = createFileRoute("/_authenticated/dashboard/blog")({
  component: BlogPage,
});

function BlogPage() {
  const queryClient = useQueryClient();
  const [query, setQuery] = useState("");

  // Queries
  const { data: posts = [], isLoading: isPostsLoading } = useQuery({
    queryKey: ["blog-posts"],
    queryFn: () => blogRepository.getPosts(),
  });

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
    // Interactive post creation mock trigger to verify UI integration works dynamically
    createMutation.mutate({
      title: `Draft post #${posts.length + 1}`,
      author: "Admin User",
      category: "News",
      status: "draft",
    });
  };

  const handleDelete = (id: string) => {
    deleteMutation.mutate(id);
  };

  const filtered = posts.filter((p) =>
    p.title.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div>
      <PageHeader
        title="Blog & News"
        description="Write, schedule, and publish content from the Algo Union editorial team."
        icon={Newspaper}
        actions={
          <Button
            className="rounded-xl gradient-primary text-primary-foreground border-0"
            onClick={handleCreate}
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

      <div className="mb-4 relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search posts..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-10 rounded-xl pl-9"
        />
      </div>

      <div className="space-y-3">
        {isPostsLoading
          ? Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-20 animate-pulse rounded-2xl bg-muted/20 border border-border/60"
              />
            ))
          : filtered.map((p) => (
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
        {!isPostsLoading && filtered.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border/60 py-16 text-center text-sm text-muted-foreground">
            No posts found.
          </div>
        )}
      </div>
    </div>
  );
}
