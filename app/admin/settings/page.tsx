"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { Loader2, Save } from "lucide-react";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetch("/api/admin/settings").then(r => r.json()).then(d => { if (d.success) setSettings(d.data.settings); }).finally(() => setLoading(false)); }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(settings) });
      if (res.ok) toast.success("Settings saved"); else toast.error("Failed to save");
    } catch { toast.error("Error"); } finally { setSaving(false); }
  };

  if (loading || !settings) return <div className="flex items-center justify-center h-64"><div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" /></div>;

  const update = (key: string, val: any) => setSettings((s: any) => ({ ...s, [key]: val }));
  const updateSocial = (key: string, val: string) => setSettings((s: any) => ({ ...s, socialLinks: { ...s.socialLinks, [key]: val } }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between"><div><h1 className="text-3xl font-bold tracking-tight">Settings</h1><p className="text-muted-foreground">Configure store settings</p></div><Button onClick={handleSave} disabled={saving}>{saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />} Save Changes</Button></div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card><CardHeader><CardTitle>General</CardTitle></CardHeader><CardContent className="space-y-4">
          <div className="space-y-2"><Label>Store Name</Label><Input value={settings.siteName} onChange={e => update("siteName", e.target.value)} /></div>
          <div className="space-y-2"><Label>Contact Email</Label><Input value={settings.contactEmail} onChange={e => update("contactEmail", e.target.value)} /></div>
          <div className="space-y-2"><Label>Contact Phone</Label><Input value={settings.contactPhone} onChange={e => update("contactPhone", e.target.value)} /></div>
          <div className="space-y-2"><Label>About Text</Label><Textarea value={settings.aboutText} onChange={e => update("aboutText", e.target.value)} rows={4} /></div>
        </CardContent></Card>

        <Card><CardHeader><CardTitle>Shipping</CardTitle></CardHeader><CardContent className="space-y-4">
          <div className="space-y-2"><Label>Flat Shipping Fee (₹)</Label><Input type="number" value={settings.shippingFeeFlat} onChange={e => update("shippingFeeFlat", Number(e.target.value))} /></div>
          <div className="space-y-2"><Label>Free Shipping Threshold (₹)</Label><Input type="number" value={settings.freeShippingThreshold} onChange={e => update("freeShippingThreshold", Number(e.target.value))} /></div>
          <Separator />
          <CardTitle className="text-base">Social Links</CardTitle>
          <div className="space-y-2"><Label>Facebook</Label><Input value={settings.socialLinks?.facebook || ""} onChange={e => updateSocial("facebook", e.target.value)} /></div>
          <div className="space-y-2"><Label>Instagram</Label><Input value={settings.socialLinks?.instagram || ""} onChange={e => updateSocial("instagram", e.target.value)} /></div>
          <div className="space-y-2"><Label>Twitter</Label><Input value={settings.socialLinks?.twitter || ""} onChange={e => updateSocial("twitter", e.target.value)} /></div>
        </CardContent></Card>
      </div>
    </div>
  );
}
