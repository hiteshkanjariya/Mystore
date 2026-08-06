"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { toast } from "sonner";
import { ArrowLeft, Package, Truck, CheckCircle, XCircle, Clock, CreditCard } from "lucide-react";

const statusIcons: Record<string, any> = {
  placed: Clock, confirmed: CheckCircle, shipped: Truck, out_for_delivery: Truck, delivered: Package, cancelled: XCircle,
};

export default function AdminOrderDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [newStatus, setNewStatus] = useState("");

  useEffect(() => {
    fetch(`/api/admin/orders/${id}`).then(r => r.json()).then(d => { if (d.success) { setOrder(d.data.order); setNewStatus(d.data.order.orderStatus); } }).finally(() => setLoading(false));
  }, [id]);

  const updateStatus = async () => {
    const res = await fetch(`/api/admin/orders/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: newStatus }) });
    const data = await res.json();
    if (res.ok) { toast.success("Status updated"); setOrder(data.data.order); } else toast.error(data.message);
  };

  const markPayment = async () => {
    const res = await fetch(`/api/admin/orders/${id}/payment`, { method: "PUT" });
    const data = await res.json();
    if (res.ok) { toast.success("Payment marked as received"); setOrder(data.data.order); } else toast.error(data.message);
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" /></div>;
  if (!order) return <div className="text-center py-10">Order not found</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}><ArrowLeft className="h-4 w-4" /></Button>
        <div><h1 className="text-2xl font-bold">Order {order.orderNumber}</h1><p className="text-muted-foreground">{formatDateTime(order.createdAt)}</p></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Order Items */}
          <Card>
            <CardHeader><CardTitle>Items ({order.items.length})</CardTitle></CardHeader>
            <CardContent>
              {order.items.map((item: any, i: number) => (
                <div key={i} className="flex items-center gap-4 py-3 border-b last:border-0">
                  {item.image && <img src={item.image} alt="" className="h-14 w-14 rounded object-cover" />}
                  <div className="flex-1"><div className="font-medium">{item.name}</div>{item.variant?.size && <span className="text-sm text-muted-foreground">Size: {item.variant.size}</span>}{item.variant?.color && <span className="text-sm text-muted-foreground ml-2">Color: {item.variant.color}</span>}</div>
                  <div className="text-right"><div className="font-medium">{formatCurrency(item.price)}</div><div className="text-sm text-muted-foreground">×{item.quantity}</div></div>
                </div>
              ))}
              <Separator className="my-4" />
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(order.subtotal)}</span></div>
                {order.discount > 0 && <div className="flex justify-between text-emerald-600"><span>Discount{order.couponCode && ` (${order.couponCode})`}</span><span>-{formatCurrency(order.discount)}</span></div>}
                <div className="flex justify-between"><span>Shipping</span><span>{order.shippingFee === 0 ? "FREE" : formatCurrency(order.shippingFee)}</span></div>
                <Separator />
                <div className="flex justify-between font-bold text-base"><span>Total</span><span>{formatCurrency(order.total)}</span></div>
              </div>
            </CardContent>
          </Card>

          {/* Status History */}
          <Card>
            <CardHeader><CardTitle>Status History</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-4">
                {order.statusHistory?.map((entry: any, i: number) => {
                  const Icon = statusIcons[entry.status] || Clock;
                  return (
                    <div key={i} className="flex items-start gap-3">
                      <div className="mt-0.5 h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center"><Icon className="h-4 w-4 text-primary" /></div>
                      <div><div className="font-medium capitalize">{entry.status.replace(/_/g, " ")}</div><div className="text-sm text-muted-foreground">{formatDateTime(entry.timestamp)}</div>{entry.note && <div className="text-sm text-muted-foreground mt-0.5">{entry.note}</div>}</div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          {/* Actions */}
          <Card>
            <CardHeader><CardTitle>Update Status</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <Select value={newStatus} onValueChange={setNewStatus}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="placed">Placed</SelectItem><SelectItem value="confirmed">Confirmed</SelectItem><SelectItem value="shipped">Shipped</SelectItem><SelectItem value="out_for_delivery">Out for Delivery</SelectItem><SelectItem value="delivered">Delivered</SelectItem><SelectItem value="cancelled">Cancelled</SelectItem><SelectItem value="returned">Returned</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={updateStatus} className="w-full" disabled={newStatus === order.orderStatus}>Update Status</Button>
              {order.paymentStatus === "pending" && (
                <Button variant="outline" onClick={markPayment} className="w-full"><CreditCard className="mr-2 h-4 w-4" /> Mark Payment Received</Button>
              )}
            </CardContent>
          </Card>

          {/* Customer Info */}
          <Card>
            <CardHeader><CardTitle>Customer</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div><span className="text-muted-foreground">Name:</span> {order.customer?.name}</div>
              <div><span className="text-muted-foreground">Email:</span> {order.customer?.email}</div>
            </CardContent>
          </Card>

          {/* Shipping Address */}
          <Card>
            <CardHeader><CardTitle>Shipping Address</CardTitle></CardHeader>
            <CardContent className="text-sm space-y-1">
              <div className="font-medium">{order.shippingAddress?.fullName}</div>
              <div>{order.shippingAddress?.addressLine1}</div>
              {order.shippingAddress?.addressLine2 && <div>{order.shippingAddress.addressLine2}</div>}
              <div>{order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.pincode}</div>
              <div className="text-muted-foreground">📞 {order.shippingAddress?.phone}</div>
            </CardContent>
          </Card>

          {/* Payment Info */}
          <Card>
            <CardHeader><CardTitle>Payment</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between"><span>Method</span><Badge>{order.paymentMethod}</Badge></div>
              <div className="flex justify-between"><span>Status</span><Badge variant={order.paymentStatus === "paid" ? "success" : "warning"}>{order.paymentStatus}</Badge></div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
