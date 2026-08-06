"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCurrency, formatDate } from "@/lib/utils";
import { toast } from "sonner";
import { Plus, Edit, Trash2, Loader2 } from "lucide-react";

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editCoupon, setEditCoupon] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ code: "", discountType: "percentage" as "flat"|"percentage", discountValue: 0, minOrderValue: 0, expiryDate: "", usageLimit: 0, isActive: true });

  const fetchCoupons = () => { setLoading(true); fetch("/api/admin/coupons").then(r => r.json()).then(d => { if (d.success) setCoupons(d.data.coupons); }).finally(() => setLoading(false)); };
  useEffect(() => { fetchCoupons(); }, []);

  const openCreate = () => { setEditCoupon(null); setForm({ code: "", discountType: "percentage", discountValue: 0, minOrderValue: 0, expiryDate: "", usageLimit: 0, isActive: true }); setDialogOpen(true); };
  const openEdit = (c: any) => { setEditCoupon(c); setForm({ code: c.code, discountType: c.discountType, discountValue: c.discountValue, minOrderValue: c.minOrderValue, expiryDate: c.expiryDate?.split("T")[0] || "", usageLimit: c.usageLimit, isActive: c.isActive }); setDialogOpen(true); };

  const handleSave = async () => {
    setSaving(true);
    try {
      const url = editCoupon ? `/api/admin/coupons/${editCoupon._id}` : "/api/admin/coupons";
      const method = editCoupon ? "PUT" : "POST";
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) { toast.error(data.message); return; }
      toast.success(editCoupon ? "Coupon updated" : "Coupon created");
      setDialogOpen(false); fetchCoupons();
    } catch { toast.error("Failed"); } finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => { if (!confirm("Delete?")) return; await fetch(`/api/admin/coupons/${id}`, { method: "DELETE" }); toast.success("Deleted"); fetchCoupons(); };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between"><div><h1 className="text-3xl font-bold tracking-tight">Coupons</h1><p className="text-muted-foreground">Manage discount coupons</p></div><Button onClick={openCreate}><Plus className="mr-2 h-4 w-4" /> Add Coupon</Button></div>
      <Card><CardContent className="pt-6"><Table><TableHeader><TableRow><TableHead>Code</TableHead><TableHead>Type</TableHead><TableHead>Value</TableHead><TableHead>Min Order</TableHead><TableHead>Usage</TableHead><TableHead>Expiry</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
        <TableBody>{coupons.map(c => {
          const isExpired = new Date(c.expiryDate) < new Date();
          return (<TableRow key={c._id}><TableCell className="font-mono font-bold">{c.code}</TableCell><TableCell className="capitalize">{c.discountType}</TableCell><TableCell>{c.discountType === "percentage" ? `${c.discountValue}%` : formatCurrency(c.discountValue)}</TableCell><TableCell>{formatCurrency(c.minOrderValue)}</TableCell><TableCell>{c.usedCount}/{c.usageLimit || "∞"}</TableCell><TableCell><span className={isExpired ? "text-destructive" : ""}>{formatDate(c.expiryDate)}</span></TableCell><TableCell><Badge variant={!c.isActive || isExpired ? "destructive" : "success"}>{!c.isActive ? "Inactive" : isExpired ? "Expired" : "Active"}</Badge></TableCell><TableCell className="text-right"><div className="flex items-center justify-end gap-1"><Button variant="ghost" size="icon" onClick={() => openEdit(c)}><Edit className="h-4 w-4" /></Button><Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(c._id)}><Trash2 className="h-4 w-4" /></Button></div></TableCell></TableRow>);
        })}{!loading && coupons.length === 0 && <TableRow><TableCell colSpan={8} className="text-center py-10 text-muted-foreground">No coupons</TableCell></TableRow>}</TableBody></Table></CardContent></Card>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}><DialogContent><DialogHeader><DialogTitle>{editCoupon ? "Edit Coupon" : "Add Coupon"}</DialogTitle></DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4"><div className="space-y-2"><Label>Code</Label><Input value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value }))} /></div><div className="space-y-2"><Label>Type</Label><Select value={form.discountType} onValueChange={v => setForm(f => ({ ...f, discountType: v as any }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="percentage">Percentage</SelectItem><SelectItem value="flat">Flat</SelectItem></SelectContent></Select></div></div>
          <div className="grid grid-cols-3 gap-4"><div className="space-y-2"><Label>Value</Label><Input type="number" value={form.discountValue} onChange={e => setForm(f => ({ ...f, discountValue: Number(e.target.value) }))} /></div><div className="space-y-2"><Label>Min Order</Label><Input type="number" value={form.minOrderValue} onChange={e => setForm(f => ({ ...f, minOrderValue: Number(e.target.value) }))} /></div><div className="space-y-2"><Label>Usage Limit (0=∞)</Label><Input type="number" value={form.usageLimit} onChange={e => setForm(f => ({ ...f, usageLimit: Number(e.target.value) }))} /></div></div>
          <div className="grid grid-cols-2 gap-4"><div className="space-y-2"><Label>Expiry Date</Label><Input type="date" value={form.expiryDate} onChange={e => setForm(f => ({ ...f, expiryDate: e.target.value }))} /></div><div className="flex items-end"><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isActive} onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))} /> Active</label></div></div>
          <Button onClick={handleSave} disabled={saving}>{saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{editCoupon ? "Update" : "Create"}</Button>
        </div>
      </DialogContent></Dialog>
    </div>
  );
}
