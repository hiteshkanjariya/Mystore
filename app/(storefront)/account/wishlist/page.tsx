"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ProductCard } from "@/components/storefront/ProductCard";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AccountWishlistPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/wishlist")
      .then((r) => r.json())
      .then((d) => {
        if (d.success && d.data.wishlist) {
          setProducts(d.data.wishlist.products || []);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="h-64 bg-muted animate-pulse rounded-2xl" />)}</div>;
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-16 border rounded-2xl bg-card space-y-4">
        <Heart className="h-12 w-12 mx-auto text-muted-foreground/50" />
        <h3 className="text-xl font-bold">Your Wishlist is Empty</h3>
        <p className="text-sm text-muted-foreground">Save items you love to your wishlist and shop them later.</p>
        <Button asChild><Link href="/products">Explore Products</Link></Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">My Wishlist ({products.length})</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {products.map((p) => (
          <ProductCard key={p._id} product={p} />
        ))}
      </div>
    </div>
  );
}
