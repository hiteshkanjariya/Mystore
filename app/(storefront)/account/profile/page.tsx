"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { User, Mail, Phone } from "lucide-react";

export default function AccountProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/customer/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setProfile(d.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-center">Loading profile...</div>;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Profile Settings</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Full Name</Label>
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" />
              <Input value={profile?.name || ""} disabled className="bg-muted/50" />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Email Address (Verified via OTP)</Label>
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <Input value={profile?.email || ""} disabled className="bg-muted/50" />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Phone Number</Label>
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-muted-foreground" />
              <Input value={profile?.phone || "Not set"} disabled className="bg-muted/50" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
