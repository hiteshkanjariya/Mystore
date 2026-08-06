"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/stores/cart-store";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  Tag,
  ShieldCheck,
  Truck,
  Sparkles,
} from "lucide-react";

export default function CartPage() {
  const router = useRouter();
  const {
    items,
    removeItem,
    updateQuantity,
    clearCart,
    coupon,
    setCoupon,
    getSubtotal,
  } = useCartStore();

  const [couponInput, setCouponInput] = useState("");
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [shippingFee, setShippingFee] = useState(50);
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(500);

  useEffect(() => {
    // Fetch shipping settings
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d) => {
        if (d.success && d.data?.settings) {
          setShippingFee(d.data.settings.shippingFeeFlat || 50);
          setFreeShippingThreshold(d.data.settings.freeShippingThreshold || 500);
        }
      });
  }, []);

  const subtotal = getSubtotal();
  const calculatedShipping = subtotal >= freeShippingThreshold || subtotal === 0 ? 0 : shippingFee;
  const discountAmount = coupon ? coupon.discount : 0;
  const grandTotal = Math.max(0, subtotal - discountAmount + calculatedShipping);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;

    setValidatingCoupon(true);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponInput.trim(),
          subtotal,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setCoupon({
          code: data.data.code,
          discountType: data.data.discountType,
          discountValue: data.data.discountValue,
          discount: data.data.discount,
        });
        toast.success("Coupon applied successfully!");
      } else {
        toast.error(data.message || "Invalid coupon code");
      }
    } catch {
      toast.error("Error validating coupon");
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setCoupon(null);
    setCouponInput("");
    toast.info("Coupon removed");
  };

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center space-y-6">
        <div className="mx-auto h-24 w-24 rounded-full bg-primary/10 text-primary flex items-center justify-center">
          <ShoppingCart className="h-12 w-12" />
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight">Your Cart is Empty</h1>
        <p className="text-muted-foreground max-w-sm mx-auto">
          Looks like you haven&apos;t added anything to your cart yet. Explore our store and discover great deals!
        </p>
        <Button asChild size="lg" className="rounded-full bg-gradient-to-r from-primary to-purple-600 px-8">
          <Link href="/products">Start Shopping Now</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-extrabold tracking-tight">Shopping Cart</h1>
        <Button variant="ghost" size="sm" onClick={clearCart} className="text-destructive">
          Clear Cart
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items List */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => {
            const price = item.product.discountPrice || item.product.price;
            return (
              <Card key={item._id} className="overflow-hidden">
                <CardContent className="p-4 sm:p-6 flex flex-col sm:flex-row items-center gap-4">
                  {/* Image */}
                  <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border bg-muted">
                    {item.product.images?.[0] ? (
                      <img
                        src={item.product.images[0]}
                        alt={item.product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                        No image
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 space-y-1 text-center sm:text-left">
                    <Link
                      href={`/products/${item.product.slug}`}
                      className="font-semibold text-base hover:text-primary transition-colors line-clamp-1"
                    >
                      {item.product.name}
                    </Link>

                    {(item.variant?.size || item.variant?.color) && (
                      <p className="text-xs text-muted-foreground">
                        {item.variant.size && <span>Size: {item.variant.size} </span>}
                        {item.variant.color && <span>Color: {item.variant.color}</span>}
                      </p>
                    )}

                    <div className="font-bold text-base text-foreground pt-1">
                      {formatCurrency(price)}
                    </div>
                  </div>

                  {/* Quantity Controls & Remove */}
                  <div className="flex items-center gap-4">
                    <div className="flex items-center border rounded-xl bg-card overflow-hidden">
                      <button
                        onClick={() => updateQuantity(item._id, item.quantity - 1)}
                        className="p-1.5 hover:bg-muted text-muted-foreground transition-colors"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-10 text-center font-bold text-sm">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item._id, item.quantity + 1)}
                        className="p-1.5 hover:bg-muted text-muted-foreground transition-colors"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeItem(item._id)}
                      className="text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}

          {/* Free shipping progress bar */}
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="p-4 flex items-center gap-3">
              <Truck className="h-5 w-5 text-primary shrink-0" />
              <div className="flex-1 text-xs">
                {subtotal >= freeShippingThreshold ? (
                  <span className="font-bold text-emerald-600 flex items-center gap-1">
                    <Sparkles className="h-3.5 w-3.5" /> You qualified for FREE Delivery!
                  </span>
                ) : (
                  <span>
                    Add <strong className="text-primary">{formatCurrency(freeShippingThreshold - subtotal)}</strong> more to get <strong>FREE Shipping!</strong>
                  </span>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Order Summary Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Coupon Form */}
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase text-muted-foreground">Promo Code</label>
                {coupon ? (
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
                    <span className="flex items-center gap-1.5 font-bold">
                      <Tag className="h-3.5 w-3.5" /> {coupon.code} (-{formatCurrency(coupon.discount)})
                    </span>
                    <button onClick={handleRemoveCoupon} className="text-xs underline hover:text-emerald-900">
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <Input
                      placeholder="Enter coupon code"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      className="uppercase"
                    />
                    <Button type="submit" variant="outline" disabled={validatingCoupon}>
                      Apply
                    </Button>
                  </form>
                )}
              </div>

              <Separator />

              {/* Totals */}
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-semibold">{formatCurrency(subtotal)}</span>
                </div>

                {coupon && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Discount</span>
                    <span>-{formatCurrency(coupon.discount)}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span className="text-muted-foreground">Delivery Charge</span>
                  <span>{calculatedShipping === 0 ? <strong className="text-emerald-600">FREE</strong> : formatCurrency(calculatedShipping)}</span>
                </div>

                <Separator />

                <div className="flex justify-between font-extrabold text-lg pt-1">
                  <span>Grand Total</span>
                  <span className="text-primary">{formatCurrency(grandTotal)}</span>
                </div>
              </div>

              {/* Checkout Button */}
              <Button
                asChild
                size="lg"
                className="w-full rounded-2xl bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 text-white font-bold h-12 shadow-lg shadow-primary/25"
              >
                <Link href="/checkout">
                  Proceed to Checkout <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>

              <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground pt-2">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Cash on Delivery (COD) available
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
