"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { CheckCircle2, Package, ShoppingBag, ArrowRight } from "lucide-react";

function ConfirmationContent() {
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get("orderNumber");
  const orderId = searchParams.get("id");

  const [order, setOrder] = useState<any>(null);

  useEffect(() => {
    if (orderId) {
      fetch(`/api/orders/${orderId}`)
        .then((r) => r.json())
        .then((d) => {
          if (d.success) setOrder(d.data.order);
        });
    }
  }, [orderId]);

  return (
    <div className="container mx-auto px-4 py-16 max-w-2xl text-center space-y-8">
      <div className="mx-auto h-20 w-20 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
        <CheckCircle2 className="h-10 w-10" />
      </div>

      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight">Order Confirmed!</h1>
        <p className="text-muted-foreground text-sm">
          Thank you for your purchase. Your order has been placed and is being processed.
        </p>
        {orderNumber && (
          <div className="inline-block px-4 py-1.5 rounded-full bg-muted font-mono font-bold text-sm text-primary mt-2">
            Order #{orderNumber}
          </div>
        )}
      </div>

      {order && (
        <Card className="text-left">
          <CardHeader>
            <CardTitle className="text-base flex items-center justify-between">
              <span>Order Details</span>
              <Badge variant="outline">{order.paymentMethod} - Pending</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              {order.items?.map((item: any, i: number) => (
                <div key={i} className="flex justify-between text-sm">
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <span className="font-medium">{formatCurrency(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="border-t pt-3 flex justify-between font-bold text-base">
              <span>Total Amount</span>
              <span className="text-primary">{formatCurrency(order.total)}</span>
            </div>

            <div className="border-t pt-3 space-y-1 text-xs text-muted-foreground">
              <p className="font-semibold text-foreground">Shipping To:</p>
              <p>{order.shippingAddress?.fullName}</p>
              <p>{order.shippingAddress?.addressLine1}, {order.shippingAddress?.city}</p>
              <p>📞 {order.shippingAddress?.phone}</p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
        <Button asChild variant="outline" size="lg" className="rounded-full">
          <Link href="/account/orders">
            <Package className="mr-2 h-4 w-4" /> View My Orders
          </Link>
        </Button>
        <Button asChild size="lg" className="rounded-full bg-gradient-to-r from-primary to-purple-600 px-8">
          <Link href="/products">
            Continue Shopping <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}

export default function OrderConfirmationPage() {
  return (
    <Suspense fallback={<div className="container mx-auto p-16 text-center">Loading confirmation...</div>}>
      <ConfirmationContent />
    </Suspense>
  );
}
