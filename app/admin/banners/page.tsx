"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, Edit, Trash2, Loader2 } from "lucide-react";

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<any[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editBanner, setEditBanner] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ image: "", title: "", subtitle: "", link: "", isActive: true, displayOrder: 0 });

  const fetchBanners = () => { fetch("/api/admin/banners").then(r => r.json()).then(d => { if (d.success) setBanners(d.data.banners); }); };
  useEffect(() => { fetchBanners(); }, []);

  const openCreate = () => { setEditBanner(null); setForm({ image: "", title: "", subtitle: "", link: "", isActive: true, displayOrder: 0 }); setDialogOpen(true); };
  const openEdit = (b: any) => { setEditBanner(b); setForm({ image: b.image, title: b.title, subtitle: b.subtitle, link: b.link, isActive: b.isActive, displayOrder: b.displayOrder }); setDialogOpen(true); };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const fd = new FormData(); fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (data.success) setForm(f => ({ ...f, image: data.data.url }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const url = editBanner ? `/api/admin/banners/${editBanner._id}` : "/api/admin/banners";
      const method = editBanner ? "PUT" : "POST";
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      if (res.ok) { toast.success(editBanner ? "Updated" : "Created"); setDialogOpen(false); fetchBanners(); } else toast.error("Failed");
    } catch { toast.error("Error"); } finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => { if (!confirm("Delete?")) return; await fetch(`/api/admin/banners/${id}`, { method: "DELETE" }); toast.success("Deleted"); fetchBanners(); };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between"><div><h1 className="text-3xl font-bold tracking-tight">Banners</h1><p className="text-muted-foreground">Manage homepage banners</p></div><Button onClick={openCreate}><Plus className="mr-2 h-4 w-4" /> Add Banner</Button></div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {banners.map(b => (
          <Card key={b._id} className="overflow-hidden">
            {b.image && <img src={b.image} alt={b.title} className="w-full h-40 object-cover" />}
            <CardContent className="p-4"><div className="flex items-center justify-between"><div><div className="font-medium">{b.title || "Untitled"}</div><div className="text-sm text-muted-foreground">{b.subtitle}</div></div><Badge variant={b.isActive ? "success" : "secondary"}>{b.isActive ? "Active" : "Inactive"}</Badge></div>
              <div className="flex gap-2 mt-3"><Button variant="outline" size="sm" onClick={() => openEdit(b)}><Edit className="mr-1 h-3 w-3" /> Edit</Button><Button variant="outline" size="sm" className="text-destructive" onClick={() => handleDelete(b._id)}><Trash2 className="mr-1 h-3 w-3" /> Delete</Button></div>
            </CardContent>
          </Card>
        ))}
        {banners.length === 0 && <div className="col-span-full text-center py-10 text-muted-foreground">No banners yet</div>}
      </div>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}><DialogContent><DialogHeader><DialogTitle>{editBanner ? "Edit Banner" : "Add Banner"}</DialogTitle></DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="space-y-2"><Label>Image</Label><Input type="file" accept="image/*" onChange={handleImageUpload} />{form.image && <img src={form.image} alt="" className="mt-2 rounded h-32 w-full object-cover" />}</div>
          <div className="space-y-2"><Label>Title</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} /></div>
          <div className="space-y-2"><Label>Subtitle</Label><Input value={form.subtitle} onChange={e => setForm(f => ({ ...f, subtitle: e.target.value }))} /></div>
          <div className="grid grid-cols-2 gap-4"><div className="space-y-2"><Label>Link</Label><Input value={form.link} onChange={e => setForm(f => ({ ...f, link: e.target.value }))} /></div><div className="space-y-2"><Label>Order</Label><Input type="number" value={form.displayOrder} onChange={e => setForm(f => ({ ...f, displayOrder: Number(e.target.value) }))} /></div></div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isActive} onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))} /> Active</label>
          <Button onClick={handleSave} disabled={saving}>{saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{editBanner ? "Update" : "Create"}</Button>
        </div>
      </DialogContent></Dialog>
    </div>
  );
}
