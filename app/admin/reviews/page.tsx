"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { formatDate } from "@/lib/utils";
import { Star, Check, X, Trash2 } from "lucide-react";

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchReviews = () => { setLoading(true); fetch("/api/admin/reviews?limit=50").then(r => r.json()).then(d => { if (d.success) setReviews(d.data.reviews); }).finally(() => setLoading(false)); };
  useEffect(() => { fetchReviews(); }, []);

  const updateReview = async (id: string, isApproved: boolean) => {
    await fetch(`/api/admin/reviews/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isApproved }) });
    toast.success(isApproved ? "Review approved" : "Review rejected");
    fetchReviews();
  };

  const deleteReview = async (id: string) => { if (!confirm("Delete?")) return; await fetch(`/api/admin/reviews/${id}`, { method: "DELETE" }); toast.success("Deleted"); fetchReviews(); };

  return (
    <div className="space-y-6">
      <div><h1 className="text-3xl font-bold tracking-tight">Reviews</h1><p className="text-muted-foreground">Moderate customer reviews</p></div>
      <Card><CardContent className="pt-6"><Table><TableHeader><TableRow><TableHead>Product</TableHead><TableHead>Customer</TableHead><TableHead>Rating</TableHead><TableHead>Comment</TableHead><TableHead>Status</TableHead><TableHead>Date</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
        <TableBody>{reviews.map(r => (
          <TableRow key={r._id}><TableCell className="font-medium">{r.product?.name || "N/A"}</TableCell><TableCell>{r.customer?.name || "N/A"}</TableCell>
            <TableCell><div className="flex items-center gap-1">{[...Array(5)].map((_, i) => <Star key={i} className={`h-3.5 w-3.5 ${i < r.rating ? "fill-amber-400 text-amber-400" : "text-gray-200"}`} />)}</div></TableCell>
            <TableCell className="max-w-xs truncate">{r.comment}</TableCell>
            <TableCell><Badge variant={r.isApproved ? "success" : "warning"}>{r.isApproved ? "Approved" : "Pending"}</Badge></TableCell>
            <TableCell className="text-muted-foreground">{formatDate(r.createdAt)}</TableCell>
            <TableCell className="text-right"><div className="flex items-center justify-end gap-1">
              {!r.isApproved && <Button variant="ghost" size="icon" className="text-emerald-600" onClick={() => updateReview(r._id, true)}><Check className="h-4 w-4" /></Button>}
              {r.isApproved && <Button variant="ghost" size="icon" className="text-amber-600" onClick={() => updateReview(r._id, false)}><X className="h-4 w-4" /></Button>}
              <Button variant="ghost" size="icon" className="text-destructive" onClick={() => deleteReview(r._id)}><Trash2 className="h-4 w-4" /></Button>
            </div></TableCell></TableRow>
        ))}{!loading && reviews.length === 0 && <TableRow><TableCell colSpan={7} className="text-center py-10 text-muted-foreground">No reviews</TableCell></TableRow>}</TableBody></Table></CardContent></Card>
    </div>
  );
}
