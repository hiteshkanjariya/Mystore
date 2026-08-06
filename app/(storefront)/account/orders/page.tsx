"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { Package, ChevronRight, Eye } from "lucide-react";

const statusColors: Record<string, "default" | "secondary" | "destructive" | "success" | "warning" | "info"> = {
  placed: "info",
  confirmed: "default",
  shipped: "default",
  out_for_delivery: "warning",
  delivered: "success",
  cancelled: "destructive",
  returned: "secondary",
};

export default function AccountOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/orders")
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setOrders(d.data.orders);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="h-24 bg-muted animate-pulse rounded-2xl" />)}</div>;
  }

  if (orders.length === 0) {
    return (
      <Card>
        <CardContent className="p-12 text-center space-y-4">
          <Package className="h-12 w-12 mx-auto text-muted-foreground/50" />
          <h3 className="text-xl font-bold">No Orders Yet</h3>
          <p className="text-sm text-muted-foreground">You haven&apos;t placed any orders yet.</p>
          <Button asChild><Link href="/products">Start Shopping</Link></Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <Card key={order._id} className="overflow-hidden hover:shadow-md transition-shadow">
          <CardContent className="p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-4">
              <div>
                <span className="font-bold text-base font-mono">{order.orderNumber}</span>
                <span className="text-xs text-muted-foreground block">{formatDateTime(order.createdAt)}</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={statusColors[order.orderStatus]}>
                  {order.orderStatus.replace(/_/g, " ")}
                </Badge>
                <Badge variant={order.paymentStatus === "paid" ? "success" : "warning"}>
                  COD {order.paymentStatus}
                </Badge>
              </div>
            </div>

            {/* Items snippet */}
            <div className="space-y-2">
              {order.items?.map((item: any, i: number) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-3">
                    {item.image && <img src={item.image} alt="" className="h-10 w-10 rounded object-cover" />}
                    <span className="font-medium line-clamp-1">{item.name} × {item.quantity}</span>
                  </div>
                  <span className="font-semibold">{formatCurrency(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between border-t pt-4">
              <span className="text-sm text-muted-foreground">Total: <strong className="text-foreground text-base">{formatCurrency(order.total)}</strong></span>
              <Button asChild variant="outline" size="sm">
                <Link href={`/account/orders/${order._id}`}>
                  View Details <ChevronRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
