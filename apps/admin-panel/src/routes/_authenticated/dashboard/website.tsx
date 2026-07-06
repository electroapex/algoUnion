import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Globe, Save, ImageIcon, Layout, Type, Link2, Users, Clock, Plus, Trash2, Edit } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { PageHeader } from "@/components/admin/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import { websiteContentRepository, SeoMetaConfig } from "@/repositories";
import { CmsApi } from "@/repositories/CmsApi";
import { PageCopyTab, FeaturesTab, FaqsTab, TestimonialsTab } from "@/components/admin/cms/CmsTabs";

export const Route = createFileRoute("/_authenticated/dashboard/website")({
  component: WebsiteContentPage,
});

function WebsiteContentPage() {
  const queryClient = useQueryClient();

  // Legacy Queries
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

  // CMS Queries
  const { data: heroBanners = [], isLoading: isHeroLoading } = useQuery({
    queryKey: ["cms-hero"],
    queryFn: () => CmsApi.getHeroBanners(),
  });
  const { data: teamMembers = [], isLoading: isTeamLoading } = useQuery({
    queryKey: ["cms-team"],
    queryFn: () => CmsApi.getTeamMembers(),
  });
  const { data: timelineEvents = [], isLoading: isTimelineLoading } = useQuery({
    queryKey: ["cms-timeline"],
    queryFn: () => CmsApi.getTimelineEvents(),
  });

  // State for modals
  const [activeTab, setActiveTab] = useState("hero");

  return (
    <div>
      <PageHeader
        title="Website Content"
        description="Manage sections, copy, media, team, and timeline across the public marketing site."
        icon={Globe}
      />

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6 rounded-xl flex-wrap h-auto">
          <TabsTrigger value="hero" className="rounded-lg">
            <Layout className="mr-2 h-3.5 w-3.5" /> Hero Banners
          </TabsTrigger>
          <TabsTrigger value="team" className="rounded-lg">
            <Users className="mr-2 h-3.5 w-3.5" /> Team
          </TabsTrigger>
          <TabsTrigger value="timeline" className="rounded-lg">
            <Clock className="mr-2 h-3.5 w-3.5" /> Timeline
          </TabsTrigger>
          <TabsTrigger value="sections" className="rounded-lg">
            <Type className="mr-2 h-3.5 w-3.5" /> Sections
          </TabsTrigger>
          <TabsTrigger value="seo" className="rounded-lg">
            <Link2 className="mr-2 h-3.5 w-3.5" /> SEO
          </TabsTrigger>
          <TabsTrigger value="media" className="rounded-lg">
            <ImageIcon className="mr-2 h-3.5 w-3.5" /> Media
          </TabsTrigger>
          <TabsTrigger value="testimonials" className="rounded-lg">
            <Users className="mr-2 h-3.5 w-3.5" /> Testimonials
          </TabsTrigger>
          <TabsTrigger value="faqs" className="rounded-lg">
            <Type className="mr-2 h-3.5 w-3.5" /> FAQs
          </TabsTrigger>
          <TabsTrigger value="features" className="rounded-lg">
            <Layout className="mr-2 h-3.5 w-3.5" /> Features
          </TabsTrigger>
          <TabsTrigger value="page-copy" className="rounded-lg">
            <Type className="mr-2 h-3.5 w-3.5" /> Page Copy
          </TabsTrigger>
        </TabsList>

        <TabsContent value="hero">
          <HeroBannersTab data={heroBanners} isLoading={isHeroLoading} />
        </TabsContent>

        <TabsContent value="team">
          <TeamMembersTab data={teamMembers} isLoading={isTeamLoading} />
        </TabsContent>

        <TabsContent value="timeline">
          <TimelineTab data={timelineEvents} isLoading={isTimelineLoading} />
        </TabsContent>

        <TabsContent value="sections">
          <SectionsTab data={sections} />
        </TabsContent>
        
        <TabsContent value="seo">
          <SeoTab data={seoData} />
        </TabsContent>

        <TabsContent value="media">
          <div className="text-sm text-muted-foreground p-6 text-center border rounded-2xl glass-strong">Media Library integration</div>
        </TabsContent>

        <TabsContent value="testimonials">
          <TestimonialsTab />
        </TabsContent>

        <TabsContent value="faqs">
          <FaqsTab />
        </TabsContent>

        <TabsContent value="features">
          <FeaturesTab />
        </TabsContent>

        <TabsContent value="page-copy">
          <PageCopyTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function HeroBannersTab({ data, isLoading }: any) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  const [form, setForm] = useState({
    title: "", subtitle: "", cta_text: "", cta_link: "", sort_order: 0, is_active: true
  });
  const [imageFile, setImageFile] = useState<File | null>(null);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => formData.append(k, String(v)));
      if (imageFile) formData.append("image", imageFile);
      if (editingId) return CmsApi.updateHeroBanner(editingId, formData);
      return CmsApi.createHeroBanner(formData);
    },
    onSuccess: () => {
      toast.success("Banner saved successfully");
      queryClient.invalidateQueries({ queryKey: ["cms-hero"] });
      setOpen(false);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => CmsApi.deleteHeroBanner(id),
    onSuccess: () => {
      toast.success("Banner deleted");
      queryClient.invalidateQueries({ queryKey: ["cms-hero"] });
    }
  });

  const handleEdit = (banner: any) => {
    setEditingId(banner.id);
    setForm({
      title: banner.title || "", subtitle: banner.subtitle || "",
      cta_text: banner.cta_text || "", cta_link: banner.cta_link || "",
      sort_order: banner.sort_order || 0, is_active: banner.is_active
    });
    setImageFile(null);
    setOpen(true);
  };

  const handleCreate = () => {
    setEditingId(null);
    setForm({ title: "", subtitle: "", cta_text: "", cta_link: "", sort_order: 0, is_active: true });
    setImageFile(null);
    setOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={handleCreate}><Plus className="w-4 h-4 mr-2" /> Add Banner</Button>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {data.map((b: any) => (
          <div key={b.id} className="rounded-2xl border border-border/60 bg-card/60 p-4 backdrop-blur-sm flex flex-col gap-2 relative overflow-hidden group min-h-[160px]">
            {b.image_url && <img src={`http://localhost:8000${b.image_url}`} className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none" />}
            <div className="relative z-10 flex justify-between">
              <h3 className="font-bold text-lg font-display">{b.title}</h3>
              <div className="flex gap-2">
                <Button size="icon" variant="secondary" className="rounded-xl" onClick={() => handleEdit(b)}><Edit className="w-4 h-4" /></Button>
                <Button size="icon" variant="destructive" className="rounded-xl" onClick={() => deleteMutation.mutate(b.id)}><Trash2 className="w-4 h-4" /></Button>
              </div>
            </div>
            <p className="relative z-10 text-sm text-muted-foreground mt-2">{b.subtitle}</p>
            {b.cta_text && (
               <div className="relative z-10 mt-auto pt-4">
                 <Badge variant="outline" className="rounded-lg">{b.cta_text}</Badge>
               </div>
            )}
          </div>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingId ? "Edit" : "Create"} Banner</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Title</Label><Input value={form.title} onChange={e => setForm({...form, title: e.target.value})} /></div>
            <div><Label>Subtitle</Label><Textarea value={form.subtitle} onChange={e => setForm({...form, subtitle: e.target.value})} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>CTA Text</Label><Input value={form.cta_text} onChange={e => setForm({...form, cta_text: e.target.value})} /></div>
              <div><Label>CTA Link</Label><Input value={form.cta_link} onChange={e => setForm({...form, cta_link: e.target.value})} /></div>
            </div>
            <div><Label>Image</Label><Input type="file" onChange={e => setImageFile(e.target.files?.[0] || null)} /></div>
            <div className="flex items-center gap-2"><Switch checked={form.is_active} onCheckedChange={v => setForm({...form, is_active: v})} /><Label>Active</Label></div>
          </div>
          <DialogFooter><Button onClick={() => saveMutation.mutate()}>Save</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function TeamMembersTab({ data, isLoading }: any) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  const [form, setForm] = useState({ name: "", role: "", bio: "", sort_order: 0 });
  const [imageFile, setImageFile] = useState<File | null>(null);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => formData.append(k, String(v)));
      if (imageFile) formData.append("image", imageFile);
      if (editingId) return CmsApi.updateTeamMember(editingId, formData);
      return CmsApi.createTeamMember(formData);
    },
    onSuccess: () => {
      toast.success("Team member saved successfully");
      queryClient.invalidateQueries({ queryKey: ["cms-team"] });
      setOpen(false);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => CmsApi.deleteTeamMember(id),
    onSuccess: () => {
      toast.success("Member deleted");
      queryClient.invalidateQueries({ queryKey: ["cms-team"] });
    }
  });

  const handleEdit = (m: any) => {
    setEditingId(m.id);
    setForm({ name: m.name, role: m.role || "", bio: m.bio || "", sort_order: m.sort_order || 0 });
    setImageFile(null);
    setOpen(true);
  };

  const handleCreate = () => {
    setEditingId(null);
    setForm({ name: "", role: "", bio: "", sort_order: 0 });
    setImageFile(null);
    setOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={handleCreate}><Plus className="w-4 h-4 mr-2" /> Add Member</Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {data.map((m: any) => (
          <div key={m.id} className="rounded-2xl border border-border/60 bg-card/60 p-6 backdrop-blur-sm text-center transition-all hover:shadow-sm">
            {m.image_url ? (
              <img src={`http://localhost:8000${m.image_url}`} className="w-20 h-20 mx-auto rounded-full object-cover mb-4 border-2 border-background shadow-sm" />
            ) : (
              <div className="w-20 h-20 mx-auto rounded-full bg-muted mb-4 border-2 border-background shadow-sm" />
            )}
            <h3 className="font-bold font-display">{m.name}</h3>
            <p className="text-sm text-primary font-medium mt-1">{m.role}</p>
            <div className="mt-5 flex justify-center gap-2">
              <Button size="icon" variant="outline" className="rounded-xl" onClick={() => handleEdit(m)}><Edit className="w-4 h-4" /></Button>
              <Button size="icon" variant="destructive" className="rounded-xl" onClick={() => deleteMutation.mutate(m.id)}><Trash2 className="w-4 h-4" /></Button>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingId ? "Edit" : "Create"} Member</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Name</Label><Input value={form.name} onChange={e => setForm({...form, name: e.target.value})} /></div>
            <div><Label>Role</Label><Input value={form.role} onChange={e => setForm({...form, role: e.target.value})} /></div>
            <div><Label>Bio</Label><Textarea value={form.bio} onChange={e => setForm({...form, bio: e.target.value})} /></div>
            <div><Label>Avatar Image</Label><Input type="file" onChange={e => setImageFile(e.target.files?.[0] || null)} /></div>
          </div>
          <DialogFooter><Button onClick={() => saveMutation.mutate()}>Save</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function TimelineTab({ data, isLoading }: any) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  const [form, setForm] = useState({ year: "", title: "", description: "", sort_order: 0 });

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (editingId) return CmsApi.updateTimelineEvent(editingId, form);
      return CmsApi.createTimelineEvent(form);
    },
    onSuccess: () => {
      toast.success("Event saved successfully");
      queryClient.invalidateQueries({ queryKey: ["cms-timeline"] });
      setOpen(false);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => CmsApi.deleteTimelineEvent(id),
    onSuccess: () => {
      toast.success("Event deleted");
      queryClient.invalidateQueries({ queryKey: ["cms-timeline"] });
    }
  });

  const handleEdit = (t: any) => {
    setEditingId(t.id);
    setForm({ year: t.year, title: t.title, description: t.description || "", sort_order: t.sort_order || 0 });
    setOpen(true);
  };

  const handleCreate = () => {
    setEditingId(null);
    setForm({ year: "", title: "", description: "", sort_order: 0 });
    setOpen(true);
  };

  return (
    <div className="space-y-4 max-w-3xl">
      <div className="flex justify-end">
        <Button onClick={handleCreate}><Plus className="w-4 h-4 mr-2" /> Add Event</Button>
      </div>
      <div className="space-y-3">
        {data.map((t: any) => (
          <div key={t.id} className="flex items-center justify-between rounded-2xl border border-border/60 bg-card/60 p-5 backdrop-blur-sm">
            <div>
              <div className="text-sm font-bold text-primary mb-1">{t.year}</div>
              <div className="font-bold font-display text-lg">{t.title}</div>
              <div className="text-sm text-muted-foreground mt-1">{t.description}</div>
            </div>
            <div className="flex gap-2 shrink-0 ml-4">
              <Button size="icon" variant="outline" className="rounded-xl" onClick={() => handleEdit(t)}><Edit className="w-4 h-4" /></Button>
              <Button size="icon" variant="destructive" className="rounded-xl" onClick={() => deleteMutation.mutate(t.id)}><Trash2 className="w-4 h-4" /></Button>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingId ? "Edit" : "Create"} Event</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Year</Label><Input value={form.year} onChange={e => setForm({...form, year: e.target.value})} /></div>
            <div><Label>Title</Label><Input value={form.title} onChange={e => setForm({...form, title: e.target.value})} /></div>
            <div><Label>Description</Label><Textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} /></div>
            <div><Label>Sort Order</Label><Input type="number" value={form.sort_order} onChange={e => setForm({...form, sort_order: parseInt(e.target.value)})} /></div>
          </div>
          <DialogFooter><Button onClick={() => saveMutation.mutate()}>Save</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SectionsTab({ data }: any) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  
  const [form, setForm] = useState({ name: "", enabled: true });

  const saveMutation = useMutation({
    mutationFn: async (updatedSections: any[]) => CmsApi.updateSections(updatedSections),
    onSuccess: () => {
      toast.success("Sections updated successfully");
      queryClient.invalidateQueries({ queryKey: ["website-sections"] });
      setOpen(false);
    }
  });

  const handleToggle = (index: number, enabled: boolean) => {
    const updated = [...data];
    updated[index] = { ...updated[index], enabled };
    saveMutation.mutate(updated);
  };

  const handleEdit = (index: number) => {
    setEditingIndex(index);
    setForm({ name: data[index].name, enabled: data[index].enabled });
    setOpen(true);
  };

  const handleDelete = (index: number) => {
    const updated = data.filter((_: any, i: number) => i !== index);
    saveMutation.mutate(updated);
  };

  const handleCreate = () => {
    setEditingIndex(null);
    setForm({ name: "", enabled: true });
    setOpen(true);
  };

  const handleSave = () => {
    let updated = [...data];
    if (editingIndex !== null) {
      updated[editingIndex] = { ...updated[editingIndex], name: form.name, enabled: form.enabled, lastEdited: 'just now' };
    } else {
      updated.push({ name: form.name, enabled: form.enabled, lastEdited: 'just now' });
    }
    saveMutation.mutate(updated);
  };

  return (
    <div className="space-y-4 max-w-2xl">
      <div className="flex justify-end">
        <Button onClick={handleCreate}><Plus className="w-4 h-4 mr-2" /> Add Section</Button>
      </div>
      <div className="space-y-3">
        {data.map((s: any, i: number) => (
          <div key={i} className="flex items-center justify-between rounded-2xl border border-border/60 bg-card/60 p-4 backdrop-blur-sm">
            <div>
              <div className="font-medium font-display text-lg">{s.name}</div>
              <div className="text-xs text-muted-foreground mt-1">
                Last edited {s.lastEdited || 'recently'}
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Switch checked={s.enabled} onCheckedChange={(v) => handleToggle(i, v)} />
                <span className="text-sm font-medium">{s.enabled ? 'Enabled' : 'Disabled'}</span>
              </div>
              <div className="flex gap-2">
                <Button size="icon" variant="outline" className="rounded-xl" onClick={() => handleEdit(i)}><Edit className="w-4 h-4" /></Button>
                <Button size="icon" variant="destructive" className="rounded-xl" onClick={() => handleDelete(i)}><Trash2 className="w-4 h-4" /></Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingIndex !== null ? "Edit" : "Create"} Section</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2"><Label>Section Name</Label><Input className="rounded-xl" value={form.name} onChange={e => setForm({...form, name: e.target.value})} /></div>
            <div className="flex items-center gap-2"><Switch checked={form.enabled} onCheckedChange={v => setForm({...form, enabled: v})} /><Label>Enabled</Label></div>
          </div>
          <DialogFooter><Button onClick={handleSave}>Save Section</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SeoTab({ data }: any) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<SeoMetaConfig>({ metaTitle: "", metaDescription: "", ogImageUrl: "" });
  
  useEffect(() => { if (data) setForm(data); }, [data]);

  const saveSeoMutation = useMutation({
    mutationFn: (d: SeoMetaConfig) => websiteContentRepository.updateSeoMeta(d),
    onSuccess: () => {
      toast.success("SEO updated");
      queryClient.invalidateQueries({ queryKey: ["website-seo"] });
    }
  });

  return (
    <div className="rounded-2xl border border-border/60 bg-card/60 p-6 backdrop-blur-sm max-w-2xl">
      <div className="space-y-4">
        <div className="space-y-2"><Label>Meta title</Label><Input className="rounded-xl h-11" value={form.metaTitle} onChange={e => setForm({...form, metaTitle: e.target.value})} /></div>
        <div className="space-y-2"><Label>Meta description</Label><Textarea className="rounded-xl" value={form.metaDescription} onChange={e => setForm({...form, metaDescription: e.target.value})} /></div>
        <div className="space-y-2"><Label>OG Image URL</Label><Input className="rounded-xl h-11" value={form.ogImageUrl} onChange={e => setForm({...form, ogImageUrl: e.target.value})} /></div>
        <Button className="rounded-xl gradient-primary text-primary-foreground border-0" onClick={() => saveSeoMutation.mutate(form)}><Save className="w-4 h-4 mr-2" /> Save SEO</Button>
      </div>
    </div>
  );
}
