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
import { SeoMetaConfig } from "@/repositories";
import { CmsApi } from "@/services/website";
import { BASE_URL } from '@/utils/api_client.js';
import { PageCopyTab, FeaturesTab, FaqsTab, TestimonialsTab } from "@/components/admin/cms/CmsTabs";

export const Route = createFileRoute("/_authenticated/dashboard/website")({
  component: WebsiteContentPage,
});

function WebsiteContentPage() {
  const queryClient = useQueryClient();

  // Legacy Queries
  const { data: sections = [], isLoading: isLoadingSections } = useQuery({
    queryKey: ["cms-sections"],
    queryFn: () => CmsApi.getSections(),
  });

  const { data: mediaItems = [], isLoading: isLoadingMedia } = useQuery({
    queryKey: ["cms-media"],
    queryFn: () => CmsApi.getMediaItems(),
  });

  const { data: seoMeta, isLoading: isLoadingSeo } = useQuery({
    queryKey: ["cms-seo"],
    queryFn: () => CmsApi.getSeoMeta(),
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

  // State for tabs
  const [activeTab, setActiveTab] = useState(() => {
    const hash = window.location.hash.replace('#', '');
    return hash || "hero";
  });

  const handleTabChange = (val: string) => {
    setActiveTab(val);
    window.history.replaceState(null, '', `#${val}`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Website Content (CMS)"
        description="Manage all homepage sections and pages dynamically."
        icon={Globe}
      />

      <Tabs value={activeTab} onValueChange={handleTabChange} className="flex flex-col md:flex-row gap-6 md:gap-8 items-start">
        <TabsList className="flex flex-row md:flex-col h-auto w-full md:w-64 shrink-0 glass-panel p-2 md:p-3 gap-2 overflow-x-auto md:overflow-visible items-stretch justify-start !bg-glass no-scrollbar">
          <div className="hidden md:block text-xs font-bold uppercase tracking-widest text-muted-foreground px-3 mb-2 mt-2">Homepage</div>
          <TabsTrigger value="hero" className="shrink-0 justify-start px-3 md:px-4 py-2 md:py-3 text-left w-auto md:w-full rounded-xl data-[state=active]:bg-primary/10 data-[state=active]:text-primary">
            <Layout className="md:mr-3 h-4 w-4 mr-2" /> <span className="whitespace-nowrap">Hero</span>
          </TabsTrigger>
          <TabsTrigger value="page-copy" className="shrink-0 justify-start px-3 md:px-4 py-2 md:py-3 text-left w-auto md:w-full rounded-xl data-[state=active]:bg-primary/10 data-[state=active]:text-primary">
            <Type className="md:mr-3 h-4 w-4 mr-2" /> <span className="whitespace-nowrap">Content</span>
          </TabsTrigger>
          <TabsTrigger value="features" className="shrink-0 justify-start px-3 md:px-4 py-2 md:py-3 text-left w-auto md:w-full rounded-xl data-[state=active]:bg-primary/10 data-[state=active]:text-primary">
            <Layout className="md:mr-3 h-4 w-4 mr-2" /> <span className="whitespace-nowrap">Features</span>
          </TabsTrigger>
          <TabsTrigger value="team" className="shrink-0 justify-start px-3 md:px-4 py-2 md:py-3 text-left w-auto md:w-full rounded-xl data-[state=active]:bg-primary/10 data-[state=active]:text-primary">
            <Users className="md:mr-3 h-4 w-4 mr-2" /> <span className="whitespace-nowrap">Mentors</span>
          </TabsTrigger>
          <TabsTrigger value="testimonials" className="shrink-0 justify-start px-3 md:px-4 py-2 md:py-3 text-left w-auto md:w-full rounded-xl data-[state=active]:bg-primary/10 data-[state=active]:text-primary">
            <Type className="md:mr-3 h-4 w-4 mr-2" /> <span className="whitespace-nowrap">Testimonials</span>
          </TabsTrigger>
          <TabsTrigger value="faqs" className="shrink-0 justify-start px-3 md:px-4 py-2 md:py-3 text-left w-auto md:w-full rounded-xl data-[state=active]:bg-primary/10 data-[state=active]:text-primary">
            <Type className="md:mr-3 h-4 w-4 mr-2" /> <span className="whitespace-nowrap">FAQs</span>
          </TabsTrigger>

          <div className="hidden md:block text-xs font-bold uppercase tracking-widest text-muted-foreground px-3 mb-2 mt-6">Settings</div>
          <TabsTrigger value="seo" className="shrink-0 justify-start px-3 md:px-4 py-2 md:py-3 text-left w-auto md:w-full rounded-xl data-[state=active]:bg-primary/10 data-[state=active]:text-primary">
            <Globe className="md:mr-3 h-4 w-4 mr-2" /> <span className="whitespace-nowrap">SEO & Meta</span>
          </TabsTrigger>
          <TabsTrigger value="sections" className="shrink-0 justify-start px-3 md:px-4 py-2 md:py-3 text-left w-auto md:w-full rounded-xl data-[state=active]:bg-primary/10 data-[state=active]:text-primary">
            <Layout className="md:mr-3 h-4 w-4 mr-2" /> <span className="whitespace-nowrap">Manage Features</span>
          </TabsTrigger>
        </TabsList>

        <div className="flex-1 min-w-0 w-full glass-panel p-6">
          <TabsContent value="hero" className="mt-0">
            <div className="mb-6"><h2 className="text-2xl font-bold font-display">Hero Banners</h2><p className="text-sm text-muted-foreground">Manage the main sliding banners on the homepage.</p></div>
            <HeroBannersTab data={heroBanners} isLoading={isHeroLoading} />
          </TabsContent>

          <TabsContent value="page-copy" className="mt-0">
            <div className="mb-6"><h2 className="text-2xl font-bold font-display">Page Content</h2><p className="text-sm text-muted-foreground">Manage dynamic text paragraphs and headings across the site.</p></div>
            <PageCopyTab />
          </TabsContent>

          <TabsContent value="features" className="mt-0">
            <div className="mb-6"><h2 className="text-2xl font-bold font-display">Features & Benefits</h2><p className="text-sm text-muted-foreground">Manage the "Why Us" section features.</p></div>
            <FeaturesTab />
          </TabsContent>

          <TabsContent value="team" className="mt-0">
            <div className="mb-6"><h2 className="text-2xl font-bold font-display">Mentors & Team</h2><p className="text-sm text-muted-foreground">Manage team members and mentors displayed on the site.</p></div>
            <TeamMembersTab data={teamMembers} isLoading={isTeamLoading} />
          </TabsContent>

          <TabsContent value="testimonials" className="mt-0">
            <div className="mb-6"><h2 className="text-2xl font-bold font-display">Testimonials</h2><p className="text-sm text-muted-foreground">Manage alumni testimonials.</p></div>
            <TestimonialsTab />
          </TabsContent>

          <TabsContent value="faqs" className="mt-0">
            <div className="mb-6"><h2 className="text-2xl font-bold font-display">FAQs</h2><p className="text-sm text-muted-foreground">Manage frequently asked questions.</p></div>
            <FaqsTab />
          </TabsContent>
          
          <TabsContent value="seo" className="mt-0">
            <div className="mb-6"><h2 className="text-2xl font-bold font-display">SEO & Meta</h2><p className="text-sm text-muted-foreground">Manage search engine optimization tags.</p></div>
            <SeoTab data={seoMeta} />
          </TabsContent>

          <TabsContent value="sections" className="mt-0">
            <div className="mb-6"><h2 className="text-2xl font-bold font-display">Manage Features</h2><p className="text-sm text-muted-foreground">Toggle features on and off.</p></div>
            <SectionsTab data={sections} />
          </TabsContent>
        </div>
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
      <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
        {(data ?? []).map((b: any) => (
          <div key={b.id} className="glass-panel p-4 flex flex-col gap-3 relative overflow-hidden group min-h-[180px]">
            {b.image_url && <img src={`${BASE_URL}${b.image_url}`} className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none" />}
            <div className="relative z-10 flex items-start justify-between gap-2">
              <h3 className="font-bold text-lg font-display pr-2 line-clamp-2">{b.title}</h3>
              <div className="flex gap-2 shrink-0">
                <Button size="icon" variant="secondary" className="rounded-xl" onClick={() => handleEdit(b)}><Edit className="w-4 h-4" /></Button>
                <Button size="icon" variant="destructive" className="rounded-xl" onClick={() => deleteMutation.mutate(b.id)}><Trash2 className="w-4 h-4" /></Button>
              </div>
            </div>
            <p className="relative z-10 text-sm text-muted-foreground line-clamp-3">{b.subtitle}</p>
            {b.cta_text && (
               <div className="relative z-10 mt-auto pt-3">
                 <Badge variant="outline" className="rounded-lg">{b.cta_text}</Badge>
               </div>
            )}
          </div>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingId ? "Edit" : "Create"} Banner</DialogTitle></DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2"><Label>Title</Label><Input className="w-full" value={form.title} onChange={e => setForm({...form, title: e.target.value})} /></div>
            <div className="md:col-span-2"><Label>Subtitle</Label><Textarea rows={4} className="w-full" value={form.subtitle} onChange={e => setForm({...form, subtitle: e.target.value})} /></div>
            <div><Label>CTA Text</Label><Input className="w-full" value={form.cta_text} onChange={e => setForm({...form, cta_text: e.target.value})} /></div>
            <div><Label>CTA Link</Label><Input className="w-full" value={form.cta_link} onChange={e => setForm({...form, cta_link: e.target.value})} /></div>
            <div className="md:col-span-2"><Label>Image</Label><Input className="w-full" type="file" onChange={e => setImageFile(e.target.files?.[0] || null)} /></div>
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
        <Button onClick={handleCreate}>
          <Plus className="w-4 h-4 mr-2" /> Add Member
        </Button>
      </div>
      <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {(data ?? []).map((m: any) => (
          <div key={m.id} className="glass-panel p-6 text-center transition-all hover:shadow-sm">
            {m.image_url ? (
              <img
                src={`${BASE_URL}${m.image_url}`}
                className="w-20 h-20 mx-auto rounded-full object-cover mb-4 border-2 border-background shadow-sm"
              />
            ) : (
              <div className="w-20 h-20 mx-auto rounded-full bg-muted mb-4 border-2 border-background shadow-sm" />
            )}
            <h3 className="font-bold font-display">{m.name}</h3>
            <p className="text-sm text-primary font-medium mt-1">{m.role}</p>
            <div className="mt-5 flex justify-center gap-2">
              <Button
                size="icon"
                variant="outline"
                className="rounded-xl"
                onClick={() => handleEdit(m)}
              >
                <Edit className="w-4 h-4" />
              </Button>
              <Button
                size="icon"
                variant="destructive"
                className="rounded-xl"
                onClick={() => deleteMutation.mutate(m.id)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit' : 'Create'} Member</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Label>Name</Label>
              <Input
                className="w-full"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div>
              <Label>Role</Label>
              <Input
                className="w-full"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              />
            </div>
            <div>
              <Label>Sort Order</Label>
              <Input
                className="w-full"
                type="number"
                value={form.sort_order}
                onChange={(e) => setForm({ ...form, sort_order: parseInt(e.target.value) || 0 })}
              />
            </div>
            <div className="md:col-span-2">
              <Label>Bio</Label>
              <Textarea
                rows={5}
                className="w-full"
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <Label>Avatar Image</Label>
              <Input
                className="w-full"
                type="file"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => saveMutation.mutate()}>Save</Button>
          </DialogFooter>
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
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={handleCreate}><Plus className="w-4 h-4 mr-2" /> Add Event</Button>
      </div>
      <div className="grid gap-4 grid-cols-1">
        {(data ?? []).map((t: any) => (
          <div key={t.id} className="glass-panel p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="text-sm font-bold text-primary mb-1">{t.year}</div>
              <div className="font-bold font-display text-lg">{t.title}</div>
              <div className="text-sm text-muted-foreground mt-1">{t.description}</div>
            </div>
            <div className="flex gap-2 shrink-0">
              <Button size="icon" variant="outline" className="rounded-xl" onClick={() => handleEdit(t)}><Edit className="w-4 h-4" /></Button>
              <Button size="icon" variant="destructive" className="rounded-xl" onClick={() => deleteMutation.mutate(t.id)}><Trash2 className="w-4 h-4" /></Button>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingId ? "Edit" : "Create"} Event</DialogTitle></DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><Label>Year</Label><Input className="w-full" value={form.year} onChange={e => setForm({...form, year: e.target.value})} /></div>
            <div><Label>Sort Order</Label><Input className="w-full" type="number" value={form.sort_order} onChange={e => setForm({...form, sort_order: parseInt(e.target.value) || 0})} /></div>
            <div className="md:col-span-2"><Label>Title</Label><Input className="w-full" value={form.title} onChange={e => setForm({...form, title: e.target.value})} /></div>
            <div className="md:col-span-2"><Label>Description</Label><Textarea rows={5} className="w-full" value={form.description} onChange={e => setForm({...form, description: e.target.value})} /></div>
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
      queryClient.invalidateQueries({ queryKey: ["cms-sections"] });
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
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={handleCreate}><Plus className="w-4 h-4 mr-2" /> Add Section</Button>
      </div>
      <div className="grid gap-4 grid-cols-1">
        {(data ?? []).map((s: any, i: number) => (
          <div key={i} className="glass-panel p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="font-medium font-display text-lg">{s.name}</div>
              <div className="text-xs text-muted-foreground mt-1">
                Last edited {s.lastEdited || 'recently'}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <Switch checked={s.enabled} onCheckedChange={(v) => handleToggle(i, v)} />
                <span className="text-sm font-medium whitespace-nowrap">{s.enabled ? 'Enabled' : 'Disabled'}</span>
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2"><Label>Section Name</Label><Input className="w-full" value={form.name} onChange={e => setForm({...form, name: e.target.value})} /></div>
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

  const seoMutation = useMutation({
    mutationFn: (d: any) => CmsApi.updateSeoMeta(d),
    onSuccess: () => {
      toast.success("SEO Meta settings saved");
      queryClient.invalidateQueries({ queryKey: ["cms-seo"] });
    },
  });

  return (
    <div className="glass-panel p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
        <div className="md:col-span-2"><Label>Meta title</Label><Input className="w-full" value={form.metaTitle} onChange={e => setForm({...form, metaTitle: e.target.value})} /></div>
        <div className="md:col-span-2"><Label>Meta description</Label><Textarea className="w-full" value={form.metaDescription} onChange={e => setForm({...form, metaDescription: e.target.value})} /></div>
        <div className="md:col-span-2"><Label>OG Image URL</Label><Input className="w-full" value={form.ogImageUrl} onChange={e => setForm({...form, ogImageUrl: e.target.value})} /></div>
        <Button className="rounded-xl gradient-primary text-primary-foreground border-0" onClick={() => seoMutation.mutate(form)}><Save className="w-4 h-4 mr-2" /> Save SEO</Button>
      </div>
    </div>
  );
}
