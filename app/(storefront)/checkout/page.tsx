"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/stores/cart-store";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import {
  MapPin,
  Plus,
  ShieldCheck,
  Truck,
  CheckCircle2,
  Loader2,
  Lock,
} from "lucide-react";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, coupon, getSubtotal, clearCart } = useCartStore();

  const [customer, setCustomer] = useState<any>(null);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);

  // New Address Form
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    fullName: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    pincode: "",
  });

  const subtotal = getSubtotal();
  const [shippingFee, setShippingFee] = useState(50);
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(500);

  useEffect(() => {
    // Check authentication
    fetch("/api/auth/customer/me")
      .then((r) => r.json())
      .then((d) => {
        if (!d.success) {
          toast.error("Please login to proceed with checkout");
          router.push("/account/login?redirect=/checkout");
          return;
        }
        setCustomer(d.data);

        // Fetch saved addresses
        return fetch("/api/addresses")
          .then((r) => r.json())
          .then((addrData) => {
            if (addrData.success) {
              setAddresses(addrData.data.addresses);
              const defaultAddr = addrData.data.addresses.find((a: any) => a.isDefault);
              if (defaultAddr) {
                setSelectedAddressId(defaultAddr._id);
              } else if (addrData.data.addresses.length > 0) {
                setSelectedAddressId(addrData.data.addresses[0]._id);
              } else {
                setShowAddAddress(true);
              }
            }
          });
      })
      .catch(() => {
        router.push("/account/login?redirect=/checkout");
      })
      .finally(() => setLoading(false));

    // Fetch settings
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d) => {
        if (d.success && d.data?.settings) {
          setShippingFee(d.data.settings.shippingFeeFlat || 50);
          setFreeShippingThreshold(d.data.settings.freeShippingThreshold || 500);
        }
      });
  }, [router]);

  const handleAddNewAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newAddress),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("Address saved!");
        setAddresses([data.data.address, ...addresses]);
        setSelectedAddressId(data.data.address._id);
        setShowAddAddress(false);
        setNewAddress({
          fullName: "",
          phone: "",
          addressLine1: "",
          addressLine2: "",
          city: "",
          state: "",
          pincode: "",
        });
      } else {
        toast.error(data.message || "Failed to save address");
      }
    } catch {
      toast.error("Error saving address");
    }
  };

  const handlePlaceOrder = async () => {
    let shippingAddressObj = null;

    if (showAddAddress) {
      if (
        !newAddress.fullName ||
        !newAddress.phone ||
        !newAddress.addressLine1 ||
        !newAddress.city ||
        !newAddress.state ||
        !newAddress.pincode
      ) {
        toast.error("Please fill in all required address fields");
        return;
      }
      shippingAddressObj = newAddress;
    } else {
      const selected = addresses.find((a) => a._id === selectedAddressId);
      if (!selected) {
        toast.error("Please select a shipping address");
        return;
      }
      shippingAddressObj = {
        fullName: selected.fullName,
        phone: selected.phone,
        addressLine1: selected.addressLine1,
        addressLine2: selected.addressLine2 || "",
        city: selected.city,
        state: selected.state,
        pincode: selected.pincode,
      };
    }

    setPlacingOrder(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shippingAddress: shippingAddressObj,
          couponCode: coupon?.code || "",
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        clearCart();
        toast.success("Order placed successfully!");
        router.push(`/checkout/confirmation?orderNumber=${data.data.order.orderNumber}&id=${data.data.order._id}`);
      } else {
        toast.error(data.message || "Failed to place order");
      }
    } catch {
      toast.error("Error placing order");
    } finally {
      setPlacingOrder(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16 flex justify-center items-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (items.length === 0) {
    router.push("/cart");
    return null;
  }

  const calculatedShipping = subtotal >= freeShippingThreshold ? 0 : shippingFee;
  const discountAmount = coupon?.discount || 0;
  const grandTotal = Math.max(0, subtotal - discountAmount + calculatedShipping);

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <h1 className="text-3xl font-extrabold tracking-tight">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Delivery Address & Payment */}
        <div className="lg:col-span-2 space-y-6">
          {/* Step 1: Shipping Address */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" /> 1. Shipping Address
              </CardTitle>
              {!showAddAddress && addresses.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAddAddress(true)}
                >
                  <Plus className="mr-1 h-4 w-4" /> Add New Address
                </Button>
              )}
            </CardHeader>
            <CardContent className="space-y-4">
              {!showAddAddress && addresses.length > 0 ? (
                <RadioGroup value={selectedAddressId} onValueChange={setSelectedAddressId}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {addresses.map((addr) => (
                      <div
                        key={addr._id}
                        className={`relative rounded-2xl border p-4 cursor-pointer transition-all ${selectedAddressId === addr._id
                            ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                            : "hover:border-border"
                          }`}
                        onClick={() => setSelectedAddressId(addr._id)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <p className="font-semibold text-sm">{addr.fullName}</p>
                            <p className="text-xs text-muted-foreground">{addr.addressLine1}</p>
                            {addr.addressLine2 && (
                              <p className="text-xs text-muted-foreground">{addr.addressLine2}</p>
                            )}
                            <p className="text-xs text-muted-foreground">
                              {addr.city}, {addr.state} {addr.pincode}
                            </p>
                            <p className="text-xs font-medium text-foreground pt-1">📞 {addr.phone}</p>
                          </div>
                          <RadioGroupItem value={addr._id} id={addr._id} />
                        </div>
                      </div>
                    ))}
                  </div>
                </RadioGroup>
              ) : (
                /* Add Address Form */
                <form onSubmit={handleAddNewAddress} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Full Name *</Label>
                      <Input
                        value={newAddress.fullName}
                        onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Phone Number *</Label>
                      <Input
                        value={newAddress.phone}
                        onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Address Line 1 *</Label>
                    <Input
                      value={newAddress.addressLine1}
                      onChange={(e) => setNewAddress({ ...newAddress, addressLine1: e.target.value })}
                      placeholder="House/Flat No., Street, Area"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Address Line 2 (Optional)</Label>
                    <Input
                      value={newAddress.addressLine2}
                      onChange={(e) => setNewAddress({ ...newAddress, addressLine2: e.target.value })}
                      placeholder="Landmark, Apartment name"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>City *</Label>
                      <Input
                        value={newAddress.city}
                        onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>State *</Label>
                      <Input
                        value={newAddress.state}
                        onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Pincode *</Label>
                      <Input
                        value={newAddress.pincode}
                        onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  {addresses.length > 0 && (
                    <div className="flex gap-2 justify-end">
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => setShowAddAddress(false)}
                      >
                        Cancel
                      </Button>
                      <Button type="submit">Save Address</Button>
                    </div>
                  )}
                </form>
              )}
            </CardContent>
          </Card>

          {/* Step 2: Payment Method (COD only) */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-600" /> 2. Payment Method
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="p-4 rounded-2xl border-2 border-emerald-500 bg-emerald-50/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs">
                    COD
                  </div>
                  <div>
                    <p className="font-bold text-sm">Cash on Delivery (COD)</p>
                    <p className="text-xs text-muted-foreground">Pay cash when your package arrives at your doorstep</p>
                  </div>
                </div>
                <CheckCircle2 className="h-6 w-6 text-emerald-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Order Summary & Place Order */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Order Items ({items.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div key={item._id} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 max-w-[200px]">
                      {item.product.images?.[0] && (
                        <img
                          src={item.product.images[0]}
                          alt=""
                          className="h-10 w-10 rounded object-cover"
                        />
                      )}
                      <span className="truncate font-medium">{item.product.name}</span>
                    </div>
                    <span className="text-muted-foreground">
                      {item.quantity} × {formatCurrency(item.product.discountPrice || item.product.price)}
                    </span>
                  </div>
                ))}
              </div>

              <Separator />

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                {coupon && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Coupon ({coupon.code})</span>
                    <span>-{formatCurrency(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Delivery</span>
                  <span>{calculatedShipping === 0 ? <strong className="text-emerald-600">FREE</strong> : formatCurrency(calculatedShipping)}</span>
                </div>

                <Separator />

                <div className="flex justify-between font-extrabold text-xl pt-1">
                  <span>Total</span>
                  <span className="text-primary">{formatCurrency(grandTotal)}</span>
                </div>
              </div>

              <Button
                size="lg"
                onClick={handlePlaceOrder}
                disabled={placingOrder}
                className="w-full rounded-2xl bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 text-white font-bold h-12 shadow-lg shadow-primary/25"
              >
                {placingOrder ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Placing Order...
                  </>
                ) : (
                  <>
                    <Lock className="mr-2 h-4 w-4" /> Place Order (COD)
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
