import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Edit, Plus, Trash2 } from "lucide-react";
import { CmsApi } from "@/services/website";
import { Textarea } from "@/components/ui/textarea";

export function TestimonialsTab() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  const [form, setForm] = useState({ name: "", role: "", quote: "", sort_order: "0", image: null as File | null });

  const { data: rawData, isLoading } = useQuery({
    queryKey: ["cms-testimonials"],
    queryFn: () => CmsApi.getTestimonials(),
  });
  const data = Array.isArray(rawData) ? rawData : [];

  const saveMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      if (editingId) return CmsApi.updateTestimonial(editingId, formData);
      return CmsApi.createTestimonial(formData);
    },
    onSuccess: () => {
      toast.success("Testimonial saved successfully");
      queryClient.invalidateQueries({ queryKey: ["cms-testimonials"] });
      setOpen(false);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => CmsApi.deleteTestimonial(id),
    onSuccess: () => {
      toast.success("Deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["cms-testimonials"] });
    }
  });

  const handleCreate = () => {
    setEditingId(null);
    setForm({ name: "", role: "", quote: "", sort_order: "0", image: null });
    setOpen(true);
  };

  const handleEdit = (item: any) => {
    setEditingId(item.id);
    setForm({ name: item.name, role: item.role || "", quote: item.quote, sort_order: String(item.sort_order), image: null });
    setOpen(true);
  };

  const handleSave = () => {
    const formData = new FormData();
    formData.append("name", form.name);
    formData.append("role", form.role);
    formData.append("quote", form.quote);
    formData.append("sort_order", form.sort_order);
    if (form.image) formData.append("image", form.image);
    saveMutation.mutate(formData);
  };

  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={handleCreate}><Plus className="w-4 h-4 mr-2" /> Add Testimonial</Button>
      </div>
      <div className="grid gap-6 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
        {data.map((t: any) => (
          <div key={t.id} className="glass-panel p-4 flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <div className="h-12 w-12 rounded-full overflow-hidden shrink-0 bg-muted">
                {t.image_url ? <img src={t.image_url} alt="" className="h-full w-full object-cover" /> : null}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-bold truncate">{t.name}</div>
                <div className="text-xs text-brand truncate">{t.role}</div>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button size="icon" variant="outline" className="rounded-xl" onClick={() => handleEdit(t)}><Edit className="w-4 h-4" /></Button>
                <Button size="icon" variant="destructive" className="rounded-xl" onClick={() => deleteMutation.mutate(t.id)}><Trash2 className="w-4 h-4" /></Button>
              </div>
            </div>
            <p className="text-sm text-muted-foreground line-clamp-3">{t.quote}</p>
          </div>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingId ? "Edit" : "Create"} Testimonial</DialogTitle></DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><Label>Name</Label><Input className="w-full" value={form.name} onChange={e => setForm({...form, name: e.target.value})} /></div>
            <div><Label>Role</Label><Input className="w-full" value={form.role} onChange={e => setForm({...form, role: e.target.value})} /></div>
            <div><Label>Sort Order</Label><Input className="w-full" type="number" value={form.sort_order} onChange={e => setForm({...form, sort_order: e.target.value})} /></div>
            <div className="md:col-span-2"><Label>Quote</Label><Textarea rows={5} className="w-full" value={form.quote} onChange={e => setForm({...form, quote: e.target.value})} /></div>
            <div className="md:col-span-2"><Label>Image</Label><Input className="w-full" type="file" onChange={e => setForm({...form, image: e.target.files?.[0] || null})} /></div>
          </div>
          <DialogFooter><Button onClick={handleSave} disabled={saveMutation.isPending}>Save</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function FaqsTab() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({ question: "", answer: "", sort_order: "0" });

  const { data: rawData, isLoading } = useQuery({
    queryKey: ["cms-faqs"],
    queryFn: () => CmsApi.getFaqs(),
  });
  const data = Array.isArray(rawData) ? rawData : [];

  const saveMutation = useMutation({
    mutationFn: async (payload: any) => {
      if (editingId) return CmsApi.updateFaq(editingId, payload);
      return CmsApi.createFaq(payload);
    },
    onSuccess: () => {
      toast.success("FAQ saved successfully");
      queryClient.invalidateQueries({ queryKey: ["cms-faqs"] });
      setOpen(false);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => CmsApi.deleteFaq(id),
    onSuccess: () => {
      toast.success("Deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["cms-faqs"] });
    }
  });

  const handleSave = () => {
    saveMutation.mutate({ question: form.question, answer: form.answer, sort_order: parseInt(form.sort_order) || 0 });
  };

  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => { setEditingId(null); setForm({ question: "", answer: "", sort_order: "0" }); setOpen(true); }}><Plus className="w-4 h-4 mr-2" /> Add FAQ</Button>
      </div>
      <div className="grid gap-4 grid-cols-1">
        {data.map((f: any) => (
          <div key={f.id} className="glass-panel p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="font-bold">{f.question}</div>
              <p className="mt-1 text-sm text-muted-foreground">{f.answer}</p>
            </div>
            <div className="flex gap-2 shrink-0">
              <Button size="icon" variant="outline" className="rounded-xl" onClick={() => { setEditingId(f.id); setForm({ question: f.question, answer: f.answer, sort_order: String(f.sort_order) }); setOpen(true); }}><Edit className="w-4 h-4" /></Button>
              <Button size="icon" variant="destructive" className="rounded-xl" onClick={() => deleteMutation.mutate(f.id)}><Trash2 className="w-4 h-4" /></Button>
            </div>
          </div>
        ))}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingId ? "Edit" : "Create"} FAQ</DialogTitle></DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2"><Label>Question</Label><Input className="w-full" value={form.question} onChange={e => setForm({...form, question: e.target.value})} /></div>
            <div className="md:col-span-2"><Label>Answer</Label><Textarea rows={5} className="w-full" value={form.answer} onChange={e => setForm({...form, answer: e.target.value})} /></div>
            <div><Label>Sort Order</Label><Input className="w-full" type="number" value={form.sort_order} onChange={e => setForm({...form, sort_order: e.target.value})} /></div>
          </div>
          <DialogFooter><Button onClick={handleSave} disabled={saveMutation.isPending}>Save</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function FeaturesTab() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({ title: "", description: "", icon: "", sort_order: "0" });

  const { data: rawData, isLoading } = useQuery({
    queryKey: ["cms-features"],
    queryFn: () => CmsApi.getFeatures(),
  });
  const data = Array.isArray(rawData) ? rawData : [];

  const saveMutation = useMutation({
    mutationFn: async (payload: any) => {
      if (editingId) return CmsApi.updateFeature(editingId, payload);
      return CmsApi.createFeature(payload);
    },
    onSuccess: () => {
      toast.success("Feature saved successfully");
      queryClient.invalidateQueries({ queryKey: ["cms-features"] });
      setOpen(false);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => CmsApi.deleteFeature(id),
    onSuccess: () => {
      toast.success("Deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["cms-features"] });
    }
  });

  const handleSave = () => {
    saveMutation.mutate({ title: form.title, description: form.description, icon: form.icon, sort_order: parseInt(form.sort_order) || 0 });
  };

  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => { setEditingId(null); setForm({ title: "", description: "", icon: "", sort_order: "0" }); setOpen(true); }}><Plus className="w-4 h-4 mr-2" /> Add Feature</Button>
      </div>
      <div className="grid gap-6 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
        {data.map((f: any) => (
          <div key={f.id} className="glass-panel p-4 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <div className="font-bold flex items-center gap-2 min-w-0 flex-1">
                <span className="h-6 w-6 rounded bg-brand/10 flex items-center justify-center text-xs text-brand shrink-0">{f.icon || 'x'}</span>
                <span className="truncate">{f.title}</span>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button size="icon" variant="outline" className="rounded-xl" onClick={() => { setEditingId(f.id); setForm({ title: f.title, description: f.description, icon: f.icon || "", sort_order: String(f.sort_order) }); setOpen(true); }}><Edit className="w-4 h-4" /></Button>
                <Button size="icon" variant="destructive" className="rounded-xl" onClick={() => deleteMutation.mutate(f.id)}><Trash2 className="w-4 h-4" /></Button>
              </div>
            </div>
            <p className="text-sm text-muted-foreground line-clamp-3">{f.description}</p>
          </div>
        ))}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingId ? "Edit" : "Create"} Feature</DialogTitle></DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2"><Label>Title</Label><Input className="w-full" value={form.title} onChange={e => setForm({...form, title: e.target.value})} /></div>
            <div><Label>Icon (lucide name)</Label><Input className="w-full" value={form.icon} onChange={e => setForm({...form, icon: e.target.value})} /></div>
            <div><Label>Sort Order</Label><Input className="w-full" type="number" value={form.sort_order} onChange={e => setForm({...form, sort_order: e.target.value})} /></div>
            <div className="md:col-span-2"><Label>Description</Label><Textarea rows={5} className="w-full" value={form.description} onChange={e => setForm({...form, description: e.target.value})} /></div>
          </div>
          <DialogFooter><Button onClick={handleSave} disabled={saveMutation.isPending}>Save</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function PageCopyTab() {
  const queryClient = useQueryClient();
  const { data = {}, isLoading } = useQuery({
    queryKey: ["cms-page-copy"],
    queryFn: () => CmsApi.getPageCopy(),
  });

  const [form, setForm] = useState<any>({});
  const [isInitialized, setIsInitialized] = useState(false);
  
  // Sync when loaded
  if (!isLoading && !isInitialized) {
    setForm(data);
    setIsInitialized(true);
  }

  const saveMutation = useMutation({
    mutationFn: async (payload: any) => CmsApi.updatePageCopy(payload),
    onSuccess: () => {
      toast.success("Page copy saved successfully");
      queryClient.invalidateQueries({ queryKey: ["cms-page-copy"] });
    }
  });

  if (isLoading) return <div>Loading...</div>;

  const handleChange = (key: string, val: string) => {
    setForm((prev: any) => ({ ...prev, [key]: val }));
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel p-6 space-y-8">
        <div>
          <h3 className="font-bold text-lg mb-4">Home Page</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2"><Label>About Section Heading</Label><Input className="w-full" value={form.home_about_heading || ''} onChange={e => handleChange('home_about_heading', e.target.value)} /></div>
            <div className="md:col-span-2"><Label>About Section Description</Label><Textarea rows={4} className="w-full" value={form.home_about_desc || ''} onChange={e => handleChange('home_about_desc', e.target.value)} /></div>
            <div className="space-y-2"><Label>Why Us Heading</Label><Input className="w-full" value={form.home_why_heading || ''} onChange={e => handleChange('home_why_heading', e.target.value)} /></div>
            <div className="md:col-span-2"><Label>Why Us Description</Label><Textarea rows={3} className="w-full" value={form.home_why_desc || ''} onChange={e => handleChange('home_why_desc', e.target.value)} /></div>
            <div className="space-y-2"><Label>Alumni Heading</Label><Input className="w-full" value={form.home_alumni_heading || ''} onChange={e => handleChange('home_alumni_heading', e.target.value)} /></div>
            <div className="md:col-span-2"><Label>Alumni Description</Label><Textarea rows={3} className="w-full" value={form.home_alumni_desc || ''} onChange={e => handleChange('home_alumni_desc', e.target.value)} /></div>
            <div className="space-y-2"><Label>FAQ Heading</Label><Input className="w-full" value={form.home_faq_heading || ''} onChange={e => handleChange('home_faq_heading', e.target.value)} /></div>
            <div className="md:col-span-2"><Label>FAQ Description</Label><Textarea rows={3} className="w-full" value={form.home_faq_desc || ''} onChange={e => handleChange('home_faq_desc', e.target.value)} /></div>
          </div>
        </div>
        
        <div>
          <h3 className="font-bold text-lg mb-4">About Page</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Hero Heading</Label><Input className="w-full" value={form.about_hero_heading || ''} onChange={e => handleChange('about_hero_heading', e.target.value)} /></div>
            <div className="md:col-span-2"><Label>Hero Description</Label><Textarea rows={3} className="w-full" value={form.about_hero_desc || ''} onChange={e => handleChange('about_hero_desc', e.target.value)} /></div>
            <div className="space-y-2"><Label>Principles Heading</Label><Input className="w-full" value={form.about_principles_heading || ''} onChange={e => handleChange('about_principles_heading', e.target.value)} /></div>
            <div className="md:col-span-2"><Label>Principles Description</Label><Textarea rows={3} className="w-full" value={form.about_principles_desc || ''} onChange={e => handleChange('about_principles_desc', e.target.value)} /></div>
            <div className="space-y-2"><Label>Team Heading</Label><Input className="w-full" value={form.about_team_heading || ''} onChange={e => handleChange('about_team_heading', e.target.value)} /></div>
            <div className="md:col-span-2"><Label>Team Description</Label><Textarea rows={3} className="w-full" value={form.about_team_desc || ''} onChange={e => handleChange('about_team_desc', e.target.value)} /></div>
            <div className="space-y-2"><Label>Timeline Heading</Label><Input className="w-full" value={form.about_timeline_heading || ''} onChange={e => handleChange('about_timeline_heading', e.target.value)} /></div>
            <div className="md:col-span-2"><Label>Timeline Description</Label><Textarea rows={3} className="w-full" value={form.about_timeline_desc || ''} onChange={e => handleChange('about_timeline_desc', e.target.value)} /></div>
            <div className="space-y-2"><Label>Office Heading</Label><Input className="w-full" value={form.about_office_heading || ''} onChange={e => handleChange('about_office_heading', e.target.value)} /></div>
            <div className="md:col-span-2"><Label>Office Description</Label><Textarea rows={3} className="w-full" value={form.about_office_desc || ''} onChange={e => handleChange('about_office_desc', e.target.value)} /></div>
          </div>
        </div>

        <Button onClick={() => saveMutation.mutate(form)} disabled={saveMutation.isPending}>Save Changes</Button>
      </div>
    </div>
  );
}
