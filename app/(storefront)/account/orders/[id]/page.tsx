"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { toast } from "sonner";
import { ArrowLeft, Clock, CheckCircle, Truck, Package, XCircle } from "lucide-react";

const statusIcons: Record<string, any> = {
  placed: Clock, confirmed: CheckCircle, shipped: Truck, out_for_delivery: Truck, delivered: Package, cancelled: XCircle,
};

export default function AccountOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();

  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    fetch(`/api/orders/${id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setOrder(d.data.order);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleCancelOrder = async () => {
    if (!confirm("Are you sure you want to cancel this order?")) return;
    setCancelling(true);
    try {
      const res = await fetch(`/api/orders/${id}/cancel`, { method: "PUT" });
      const data = await res.json();
      if (res.ok) {
        toast.success("Order cancelled successfully");
        setOrder(data.data.order);
      } else {
        toast.error(data.message || "Failed to cancel order");
      }
    } catch {
      toast.error("Error cancelling order");
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <div className="flex justify-center p-12"><div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" /></div>;
  if (!order) return <div>Order not found</div>;

  const canCancel = ["placed", "confirmed"].includes(order.orderStatus);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-xl font-bold font-mono">Order #{order.orderNumber}</h1>
            <p className="text-xs text-muted-foreground">{formatDateTime(order.createdAt)}</p>
          </div>
        </div>

        {canCancel && (
          <Button variant="destructive" size="sm" onClick={handleCancelOrder} disabled={cancelling}>
            {cancelling ? "Cancelling..." : "Cancel Order"}
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          {/* Order Items */}
          <Card>
            <CardHeader><CardTitle className="text-base">Ordered Items</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {order.items?.map((item: any, i: number) => (
                <div key={i} className="flex items-center justify-between text-sm py-2 border-b last:border-0">
                  <div className="flex items-center gap-3">
                    {item.image && <img src={item.image} alt="" className="h-12 w-12 rounded object-cover" />}
                    <div>
                      <div className="font-medium">{item.name}</div>
                      {(item.variant?.size || item.variant?.color) && (
                        <div className="text-xs text-muted-foreground">
                          {item.variant.size && <span>Size: {item.variant.size} </span>}
                          {item.variant.color && <span>Color: {item.variant.color}</span>}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{formatCurrency(item.price)}</div>
                    <div className="text-xs text-muted-foreground">Qty: {item.quantity}</div>
                  </div>
                </div>
              ))}

              <Separator />

              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(order.subtotal)}</span></div>
                {order.discount > 0 && <div className="flex justify-between text-emerald-600"><span>Discount</span><span>-{formatCurrency(order.discount)}</span></div>}
                <div className="flex justify-between"><span>Shipping</span><span>{order.shippingFee === 0 ? "FREE" : formatCurrency(order.shippingFee)}</span></div>
                <Separator />
                <div className="flex justify-between font-bold text-base pt-1"><span>Total Paid</span><span>{formatCurrency(order.total)}</span></div>
              </div>
            </CardContent>
          </Card>

          {/* Status Timeline */}
          <Card>
            <CardHeader><CardTitle className="text-base">Order Progress</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-4">
                {order.statusHistory?.map((entry: any, i: number) => {
                  const Icon = statusIcons[entry.status] || Clock;
                  return (
                    <div key={i} className="flex items-start gap-3">
                      <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="font-semibold text-sm capitalize">{entry.status.replace(/_/g, " ")}</div>
                        <div className="text-xs text-muted-foreground">{formatDateTime(entry.timestamp)}</div>
                        {entry.note && <div className="text-xs text-muted-foreground mt-0.5">{entry.note}</div>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Side summary */}
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Shipping Address</CardTitle></CardHeader>
            <CardContent className="text-sm space-y-1">
              <p className="font-semibold">{order.shippingAddress?.fullName}</p>
              <p>{order.shippingAddress?.addressLine1}</p>
              {order.shippingAddress?.addressLine2 && <p>{order.shippingAddress.addressLine2}</p>}
              <p>{order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.pincode}</p>
              <p className="text-muted-foreground pt-1">📞 {order.shippingAddress?.phone}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Payment Method</CardTitle></CardHeader>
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
