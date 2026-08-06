"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { Search, Eye } from "lucide-react";

const statusColors: Record<string, "default" | "secondary" | "destructive" | "success" | "warning" | "info"> = {
  placed: "info", confirmed: "default", shipped: "default", out_for_delivery: "warning", delivered: "success", cancelled: "destructive", returned: "secondary",
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<any>(null);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: "20" });
    if (search) params.set("search", search);
    if (statusFilter !== "all") params.set("status", statusFilter);
    fetch(`/api/admin/orders?${params}`)
      .then(r => r.json())
      .then(d => { if (d.success) { setOrders(d.data.orders); setPagination(d.data.pagination); } })
      .finally(() => setLoading(false));
  }, [page, search, statusFilter]);

  return (
    <div className="space-y-6">
      <div><h1 className="text-3xl font-bold tracking-tight">Orders</h1><p className="text-muted-foreground">Manage customer orders</p></div>
      <Card><CardContent className="pt-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="relative flex-1 max-w-sm"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input placeholder="Search by order #" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} className="pl-9" /></div>
          <Select value={statusFilter} onValueChange={v => { setStatusFilter(v); setPage(1); }}><SelectTrigger className="w-44"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All Status</SelectItem><SelectItem value="placed">Placed</SelectItem><SelectItem value="confirmed">Confirmed</SelectItem><SelectItem value="shipped">Shipped</SelectItem><SelectItem value="delivered">Delivered</SelectItem><SelectItem value="cancelled">Cancelled</SelectItem></SelectContent></Select>
        </div>
        <Table>
          <TableHeader><TableRow><TableHead>Order #</TableHead><TableHead>Customer</TableHead><TableHead>Items</TableHead><TableHead>Total</TableHead><TableHead>Status</TableHead><TableHead>Payment</TableHead><TableHead>Date</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
          <TableBody>
            {orders.map(o => (
              <TableRow key={o._id}>
                <TableCell className="font-medium font-mono">{o.orderNumber}</TableCell>
                <TableCell>{o.customer?.name || "N/A"}</TableCell>
                <TableCell>{o.items?.length} items</TableCell>
                <TableCell className="font-medium">{formatCurrency(o.total)}</TableCell>
                <TableCell><Badge variant={statusColors[o.orderStatus]}>{o.orderStatus.replace(/_/g, " ")}</Badge></TableCell>
                <TableCell><Badge variant={o.paymentStatus === "paid" ? "success" : "warning"}>{o.paymentStatus}</Badge></TableCell>
                <TableCell className="text-muted-foreground">{formatDateTime(o.createdAt)}</TableCell>
                <TableCell className="text-right"><Button variant="ghost" size="icon" asChild><Link href={`/admin/orders/${o._id}`}><Eye className="h-4 w-4" /></Link></Button></TableCell>
              </TableRow>
            ))}
            {!loading && orders.length === 0 && <TableRow><TableCell colSpan={8} className="text-center py-10 text-muted-foreground">No orders found</TableCell></TableRow>}
          </TableBody>
        </Table>
        {pagination && pagination.pages > 1 && (
          <div className="flex items-center justify-between mt-4">
            <p className="text-sm text-muted-foreground">Page {pagination.page} of {pagination.pages}</p>
            <div className="flex gap-2"><Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Previous</Button><Button variant="outline" size="sm" disabled={page >= pagination.pages} onClick={() => setPage(p => p + 1)}>Next</Button></div>
          </div>
        )}
      </CardContent></Card>
    </div>
  );
}
