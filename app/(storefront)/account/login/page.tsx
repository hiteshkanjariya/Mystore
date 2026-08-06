"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Loader2, Mail, KeyRound, User, Sparkles, ArrowRight } from "lucide-react";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/account/orders";

  // Flow steps: 'email' | 'otp' | 'profile'
  const [step, setStep] = useState<"email" | "otp" | "profile">("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);

  // Cooldown timer for resend OTP
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    try {
      const res = await fetch("/api/auth/customer/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success(data.message || "OTP sent to your email");
        setStep("otp");
        setCooldown(60);
      } else {
        toast.error(data.message || "Failed to send OTP");
      }
    } catch {
      toast.error("Error sending OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp) return;

    setLoading(true);
    try {
      const res = await fetch("/api/auth/customer/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        if (data.data.needsProfile) {
          setStep("profile");
        } else {
          toast.success("Login successful!");
          router.push(redirect);
        }
      } else {
        toast.error(data.message || "Invalid OTP");
      }
    } catch {
      toast.error("Error verifying OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    setLoading(true);
    try {
      const res = await fetch("/api/auth/customer/complete-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, name, phone }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        toast.success("Profile created! Welcome to MyStore.");
        router.push(redirect);
      } else {
        toast.error(data.message || "Failed to complete profile");
      }
    } catch {
      toast.error("Error completing profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md shadow-2xl border-border/50">
        <CardHeader className="text-center">
          <div className="mx-auto mb-3 h-12 w-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-bold">
            {step === "email" ? <Mail className="h-6 w-6" /> : step === "otp" ? <KeyRound className="h-6 w-6" /> : <User className="h-6 w-6" />}
          </div>
          <CardTitle className="text-2xl font-bold">
            {step === "email" ? "Sign In / Register" : step === "otp" ? "Enter OTP Code" : "Complete Profile"}
          </CardTitle>
          <CardDescription>
            {step === "email"
              ? "Enter your email to receive a 6-digit OTP code"
              : step === "otp"
              ? `We sent a 6-digit code to ${email}`
              : "Enter your name to complete registration"}
          </CardDescription>
        </CardHeader>

        <CardContent>
          {step === "email" && (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your.email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoFocus
                />
              </div>
              <Button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-primary to-purple-600">
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Send OTP"}
              </Button>
            </form>
          )}

          {step === "otp" && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="otp">6-Digit Verification Code</Label>
                <Input
                  id="otp"
                  type="text"
                  placeholder="123456"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="text-center text-xl tracking-widest font-mono"
                  required
                  autoFocus
                />
              </div>
              <Button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-primary to-purple-600">
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Verify OTP"}
              </Button>

              <div className="flex items-center justify-between pt-2 text-xs">
                <button
                  type="button"
                  onClick={() => setStep("email")}
                  className="text-muted-foreground hover:underline"
                >
                  Change Email
                </button>
                <button
                  type="button"
                  disabled={cooldown > 0 || loading}
                  onClick={(e) => handleSendOtp(e)}
                  className="text-primary font-medium hover:underline disabled:opacity-50"
                >
                  {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend OTP"}
                </button>
              </div>
            </form>
          )}

          {step === "profile" && (
            <form onSubmit={handleCompleteProfile} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoFocus
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number (Optional)</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+91 9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <Button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-primary to-purple-600">
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Complete Account"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function AccountLoginPage() {
  return (
    <Suspense fallback={<div className="container mx-auto p-16 text-center">Loading auth...</div>}>
      <LoginContent />
    </Suspense>
  );
}
