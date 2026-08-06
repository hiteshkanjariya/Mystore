"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, Edit, Trash2, MapPin } from "lucide-react";

export default function AccountAddressesPage() {
  const [addresses, setAddresses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editAddress, setEditAddress] = useState<any>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    fullName: "", phone: "", addressLine1: "", addressLine2: "", city: "", state: "", pincode: "", isDefault: false,
  });

  const fetchAddresses = () => {
    setLoading(true);
    fetch("/api/addresses")
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setAddresses(d.data.addresses);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchAddresses(); }, []);

  const openCreate = () => {
    setEditAddress(null);
    setForm({ fullName: "", phone: "", addressLine1: "", addressLine2: "", city: "", state: "", pincode: "", isDefault: false });
    setDialogOpen(true);
  };

  const openEdit = (addr: any) => {
    setEditAddress(addr);
    setForm({
      fullName: addr.fullName, phone: addr.phone, addressLine1: addr.addressLine1,
      addressLine2: addr.addressLine2 || "", city: addr.city, state: addr.state, pincode: addr.pincode, isDefault: addr.isDefault,
    });
    setDialogOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editAddress ? "/api/addresses" : "/api/addresses";
      const method = editAddress ? "PUT" : "POST";
      const payload = editAddress ? { id: editAddress._id, ...form } : form;

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        toast.success(editAddress ? "Address updated" : "Address added");
        setDialogOpen(false);
        fetchAddresses();
      } else {
        toast.error("Failed to save address");
      }
    } catch {
      toast.error("Error saving address");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete address?")) return;
    const res = await fetch(`/api/addresses?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Address deleted");
      fetchAddresses();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Saved Addresses</h2>
        <Button onClick={openCreate} size="sm"><Plus className="mr-1 h-4 w-4" /> Add New Address</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {addresses.map((addr) => (
          <Card key={addr._id} className="relative">
            <CardContent className="p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm">{addr.fullName}</span>
                {addr.isDefault && <Badge variant="info">Default</Badge>}
              </div>
              <p className="text-xs text-muted-foreground">{addr.addressLine1}</p>
              {addr.addressLine2 && <p className="text-xs text-muted-foreground">{addr.addressLine2}</p>}
              <p className="text-xs text-muted-foreground">{addr.city}, {addr.state} {addr.pincode}</p>
              <p className="text-xs font-medium pt-1">📞 {addr.phone}</p>

              <div className="flex gap-2 pt-2 border-t">
                <Button variant="ghost" size="sm" onClick={() => openEdit(addr)}><Edit className="mr-1 h-3 w-3" /> Edit</Button>
                <Button variant="ghost" size="sm" className="text-destructive" onClick={() => handleDelete(addr._id)}><Trash2 className="mr-1 h-3 w-3" /> Delete</Button>
              </div>
            </CardContent>
          </Card>
        ))}

        {!loading && addresses.length === 0 && (
          <div className="col-span-full text-center py-12 border rounded-2xl bg-card space-y-3">
            <MapPin className="h-8 w-8 mx-auto text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground">No saved addresses found.</p>
            <Button onClick={openCreate} variant="outline">Add Your First Address</Button>
          </div>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editAddress ? "Edit Address" : "Add New Address"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4 pt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Full Name *</Label><Input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required /></div>
              <div className="space-y-2"><Label>Phone *</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required /></div>
            </div>
            <div className="space-y-2"><Label>Address Line 1 *</Label><Input value={form.addressLine1} onChange={(e) => setForm({ ...form, addressLine1: e.target.value })} required /></div>
            <div className="space-y-2"><Label>Address Line 2</Label><Input value={form.addressLine2} onChange={(e) => setForm({ ...form, addressLine2: e.target.value })} /></div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2"><Label>City *</Label><Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required /></div>
              <div className="space-y-2"><Label>State *</Label><Input value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} required /></div>
              <div className="space-y-2"><Label>Pincode *</Label><Input value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} required /></div>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.isDefault} onChange={(e) => setForm({ ...form, isDefault: e.target.checked })} /> Set as default address
            </label>
            <Button type="submit" disabled={saving} className="w-full bg-primary">{saving ? "Saving..." : editAddress ? "Update Address" : "Save Address"}</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
