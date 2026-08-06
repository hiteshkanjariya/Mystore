"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";
import { Search, UserCheck, UserX } from "lucide-react";

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<any>(null);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/admin/customers?page=${page}&limit=20&search=${search}`)
      .then(r => r.json()).then(d => { if (d.success) { setCustomers(d.data.customers); setPagination(d.data.pagination); } }).finally(() => setLoading(false));
  }, [page, search]);

  const toggleActive = async (id: string, isActive: boolean) => {
    const res = await fetch(`/api/admin/customers/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isActive: !isActive }) });
    if (res.ok) { toast.success(isActive ? "Customer deactivated" : "Customer activated"); setCustomers(cs => cs.map(c => c._id === id ? { ...c, isActive: !isActive } : c)); }
  };

  return (
    <div className="space-y-6">
      <div><h1 className="text-3xl font-bold tracking-tight">Customers</h1><p className="text-muted-foreground">Manage customer accounts</p></div>
      <Card><CardContent className="pt-6">
        <div className="mb-4 max-w-sm relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input placeholder="Search customers..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} className="pl-9" /></div>
        <Table>
          <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Phone</TableHead><TableHead>Joined</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
          <TableBody>
            {customers.map(c => (
              <TableRow key={c._id}>
                <TableCell className="font-medium">{c.name}</TableCell><TableCell>{c.email}</TableCell><TableCell>{c.phone || "—"}</TableCell><TableCell>{formatDate(c.createdAt)}</TableCell>
                <TableCell><Badge variant={c.isActive ? "success" : "destructive"}>{c.isActive ? "Active" : "Inactive"}</Badge></TableCell>
                <TableCell className="text-right"><Button variant="ghost" size="sm" onClick={() => toggleActive(c._id, c.isActive)}>{c.isActive ? <><UserX className="mr-1 h-4 w-4" /> Deactivate</> : <><UserCheck className="mr-1 h-4 w-4" /> Activate</>}</Button></TableCell>
              </TableRow>
            ))}
            {!loading && customers.length === 0 && <TableRow><TableCell colSpan={6} className="text-center py-10 text-muted-foreground">No customers found</TableCell></TableRow>}
          </TableBody>
        </Table>
        {pagination && pagination.pages > 1 && (<div className="flex items-center justify-between mt-4"><p className="text-sm text-muted-foreground">Page {pagination.page} of {pagination.pages}</p><div className="flex gap-2"><Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Previous</Button><Button variant="outline" size="sm" disabled={page >= pagination.pages} onClick={() => setPage(p => p + 1)}>Next</Button></div></div>)}
      </CardContent></Card>
    </div>
  );
}
