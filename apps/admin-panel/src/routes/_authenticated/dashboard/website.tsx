import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Globe, Save, ImageIcon, Layout, Type, Link2 } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { PageHeader } from "@/components/admin/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { toast } from "sonner";
import {
  websiteContentRepository,
  HeroSectionConfig,
  WebsiteSectionStatus,
  SeoMetaConfig,
} from "@/repositories";

export const Route = createFileRoute("/_authenticated/dashboard/website")({
  component: WebsiteContentPage,
});

function WebsiteContentPage() {
  const queryClient = useQueryClient();

  // Queries
  const { data: heroData, isLoading: isHeroLoading } = useQuery({
    queryKey: ["website-hero"],
    queryFn: () => websiteContentRepository.getHeroSection(),
  });

  const { data: sections = [], isLoading: isSectionsLoading } = useQuery({
    queryKey: ["website-sections"],
    queryFn: () => websiteContentRepository.getSections(),
  });

  const { data: mediaItems = [], isLoading: isMediaLoading } = useQuery({
    queryKey: ["website-media"],
    queryFn: () => websiteContentRepository.getMediaItems(),
  });

  const { data: seoData, isLoading: isSeoLoading } = useQuery({
    queryKey: ["website-seo"],
    queryFn: () => websiteContentRepository.getSeoMeta(),
  });

  // Local Form states
  const [heroForm, setHeroForm] = useState<HeroSectionConfig>({
    headline: "",
    subhead: "",
    cta: "",
    ctaLink: "",
    showStats: true,
  });

  const [seoForm, setSeoForm] = useState<SeoMetaConfig>({
    metaTitle: "",
    metaDescription: "",
    ogImageUrl: "",
  });

  useEffect(() => {
    if (heroData) {
      setHeroForm(heroData);
    }
  }, [heroData]);

  useEffect(() => {
    if (seoData) {
      setSeoForm(seoData);
    }
  }, [seoData]);

  // Mutations
  const saveHeroMutation = useMutation({
    mutationFn: (data: HeroSectionConfig) =>
      websiteContentRepository.updateHeroSection(data),
    onSuccess: () => {
      toast.success("Hero settings updated");
      queryClient.invalidateQueries({ queryKey: ["website-hero"] });
    },
  });

  const saveSeoMutation = useMutation({
    mutationFn: (data: SeoMetaConfig) =>
      websiteContentRepository.updateSeoMeta(data),
    onSuccess: () => {
      toast.success("SEO metadata updated");
      queryClient.invalidateQueries({ queryKey: ["website-seo"] });
    },
  });

  const toggleSectionMutation = useMutation({
    mutationFn: ({ name, enabled }: { name: string; enabled: boolean }) =>
      websiteContentRepository.updateSectionStatus(name, enabled),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["website-sections"] });
    },
  });

  const handlePublish = () => {
    saveHeroMutation.mutate(heroForm);
    saveSeoMutation.mutate(seoForm);
    toast.success("Published to production");
  };

  const handleToggleSection = (name: string, enabled: boolean) => {
    toggleSectionMutation.mutate({ name, enabled });
  };

  const isLoading =
    isHeroLoading || isSectionsLoading || isMediaLoading || isSeoLoading;

  return (
    <div>
      <PageHeader
        title="Website Content"
        description="Manage sections, copy, and media across the public marketing site."
        icon={Globe}
        actions={
          <Button
            className="rounded-xl gradient-primary text-primary-foreground border-0"
            onClick={handlePublish}
            disabled={isLoading}
          >
            <Save className="mr-2 h-4 w-4" /> Publish changes
          </Button>
        }
      />

      <Tabs defaultValue="hero">
        <TabsList className="mb-6 rounded-xl">
          <TabsTrigger value="hero" className="rounded-lg">
            <Layout className="mr-2 h-3.5 w-3.5" /> Hero
          </TabsTrigger>
          <TabsTrigger value="sections" className="rounded-lg">
            <Type className="mr-2 h-3.5 w-3.5" /> Sections
          </TabsTrigger>
          <TabsTrigger value="media" className="rounded-lg">
            <ImageIcon className="mr-2 h-3.5 w-3.5" /> Media
          </TabsTrigger>
          <TabsTrigger value="seo" className="rounded-lg">
            <Link2 className="mr-2 h-3.5 w-3.5" /> SEO
          </TabsTrigger>
        </TabsList>

        <TabsContent value="hero" className="grid gap-4 lg:grid-cols-3">
          <div className="rounded-2xl border border-border/60 bg-card/60 p-6 backdrop-blur-sm lg:col-span-2">
            <h3 className="mb-4 font-display font-semibold">Hero section</h3>
            {isHeroLoading ? (
              <div className="space-y-4 animate-pulse">
                <div className="h-10 bg-muted/20 rounded" />
                <div className="h-10 bg-muted/20 rounded" />
                <div className="h-10 bg-muted/20 rounded" />
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="heroHead">Headline</Label>
                  <Input
                    id="heroHead"
                    className="h-11 rounded-xl"
                    value={heroForm.headline}
                    onChange={(e) =>
                      setHeroForm({ ...heroForm, headline: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="heroSub">Subheadline</Label>
                  <Textarea
                    id="heroSub"
                    className="rounded-xl"
                    rows={3}
                    value={heroForm.subhead}
                    onChange={(e) =>
                      setHeroForm({ ...heroForm, subhead: e.target.value })
                    }
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="ctaText">CTA text</Label>
                    <Input
                      id="ctaText"
                      className="h-11 rounded-xl"
                      value={heroForm.cta}
                      onChange={(e) =>
                        setHeroForm({ ...heroForm, cta: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ctaLnk">CTA link</Label>
                    <Input
                      id="ctaLnk"
                      className="h-11 rounded-xl"
                      value={heroForm.ctaLink}
                      onChange={(e) =>
                        setHeroForm({ ...heroForm, ctaLink: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-border/60 p-3">
                  <div>
                    <div className="text-sm font-medium">Show stats strip</div>
                    <div className="text-xs text-muted-foreground">
                      Display applicants, hires, and program count under hero.
                    </div>
                  </div>
                  <Switch
                    checked={heroForm.showStats}
                    onCheckedChange={(v) =>
                      setHeroForm({ ...heroForm, showStats: v })
                    }
                  />
                </div>
              </div>
            )}
          </div>
          <div className="rounded-2xl border border-border/60 bg-card/60 p-6 backdrop-blur-sm">
            <div className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Live preview
            </div>
            <div className="rounded-xl border border-border/40 bg-background p-5">
              <div className="font-display text-xl font-bold leading-tight">
                {heroForm.headline || "Headline"}
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                {heroForm.subhead || "Subheadline goes here."}
              </p>
              <Button className="mt-3 h-9 rounded-xl gradient-primary text-primary-foreground border-0">
                {heroForm.cta || "CTA"}
              </Button>
              {heroForm.showStats && (
                <div className="mt-4 grid grid-cols-3 gap-2 border-t border-border/60 pt-3 text-center text-xs">
                  <div>
                    <div className="font-semibold">0</div>
                    <div className="text-muted-foreground">Applicants</div>
                  </div>
                  <div>
                    <div className="font-semibold">0</div>
                    <div className="text-muted-foreground">Hires</div>
                  </div>
                  <div>
                    <div className="font-semibold">0</div>
                    <div className="text-muted-foreground">Programs</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="sections" className="space-y-3">
          {isSectionsLoading
            ? Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-16 animate-pulse rounded-2xl bg-muted/20 border border-border/60"
                />
              ))
            : sections.map((s) => (
                <div
                  key={s.name}
                  className="flex items-center justify-between rounded-2xl border border-border/60 bg-card/60 p-4 backdrop-blur-sm"
                >
                  <div>
                    <div className="font-medium">{s.name}</div>
                    <div className="text-xs text-muted-foreground">
                      Last edited {s.lastEdited}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Switch
                      checked={s.enabled}
                      onCheckedChange={(v) => handleToggleSection(s.name, v)}
                    />
                    <Button variant="outline" size="sm" className="rounded-xl">
                      Edit
                    </Button>
                  </div>
                </div>
              ))}
        </TabsContent>

        <TabsContent
          value="media"
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          {isMediaLoading
            ? Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-square animate-pulse rounded-2xl bg-muted/20 border border-border/60"
                />
              ))
            : mediaItems.map((m, i) => (
                <div
                  key={i}
                  className="aspect-square rounded-2xl border border-border/60 bg-gradient-to-br from-primary/20 to-secondary/20 p-3 backdrop-blur-sm"
                >
                  <div className="flex h-full flex-col justify-end">
                    <div className="text-xs font-medium">{m.filename}</div>
                    <div className="text-[10px] text-muted-foreground">
                      {m.dimensions} · {m.size}
                    </div>
                  </div>
                </div>
              ))}
          {!isMediaLoading && mediaItems.length === 0 && (
            <div className="col-span-full py-16 text-center text-sm text-muted-foreground">
              No media items uploaded.
            </div>
          )}
        </TabsContent>

        <TabsContent
          value="seo"
          className="rounded-2xl border border-border/60 bg-card/60 p-6 backdrop-blur-sm"
        >
          {isSeoLoading ? (
            <div className="space-y-4 animate-pulse">
              <div className="h-10 bg-muted/20 rounded" />
              <div className="h-10 bg-muted/20 rounded" />
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="metaT">Meta title</Label>
                <Input
                  id="metaT"
                  className="h-11 rounded-xl"
                  value={seoForm.metaTitle}
                  onChange={(e) =>
                    setSeoForm({ ...seoForm, metaTitle: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="metaD">Meta description</Label>
                <Textarea
                  id="metaD"
                  className="rounded-xl"
                  rows={3}
                  value={seoForm.metaDescription}
                  onChange={(e) =>
                    setSeoForm({ ...seoForm, metaDescription: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ogImg">Open Graph image URL</Label>
                <Input
                  id="ogImg"
                  className="h-11 rounded-xl"
                  placeholder="https://..."
                  value={seoForm.ogImageUrl}
                  onChange={(e) =>
                    setSeoForm({ ...seoForm, ogImageUrl: e.target.value })
                  }
                />
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
