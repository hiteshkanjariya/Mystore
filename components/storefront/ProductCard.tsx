"use client";

import Link from "next/link";
import { formatCurrency, getDiscountPercentage } from "@/lib/utils";
import { useCartStore } from "@/stores/cart-store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, ShoppingCart, Heart } from "lucide-react";
import { toast } from "sonner";

export interface ProductCardProps {
  product: {
    _id: string;
    name: string;
    slug: string;
    price: number;
    discountPrice?: number;
    images: string[];
    ratingsAverage?: number;
    ratingsCount?: number;
    stock: number;
    isFeatured?: boolean;
    category?: { name: string };
  };
}

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (product.stock <= 0) {
      toast.error("Product is out of stock");
      return;
    }

    addItem({
      _id: product._id,
      product: {
        _id: product._id,
        name: product.name,
        price: product.price,
        discountPrice: product.discountPrice,
        images: product.images,
        stock: product.stock,
        slug: product.slug,
      },
      quantity: 1,
    });

    toast.success(`Added to cart!`);
  };

  const handleAddToWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product._id }),
      });
      if (res.ok) {
        toast.success("Added to wishlist");
      } else {
        toast.error("Please login to add to wishlist");
      }
    } catch {
      toast.error("Failed to add to wishlist");
    }
  };

  const discountPercent = getDiscountPercentage(product.price, product.discountPrice || 0);

  return (
    <Link href={`/products/${product.slug}`} className="group block">
      <div className="relative overflow-hidden rounded-xl sm:rounded-2xl border bg-card text-card-foreground shadow-sm transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
        {/* Badges */}
        <div className="absolute top-2 left-2 sm:top-3 sm:left-3 z-10 flex flex-col gap-1">
          {discountPercent > 0 && (
            <Badge className="bg-rose-500 hover:bg-rose-600 text-white font-bold px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-xs shadow-md">
              -{discountPercent}%
            </Badge>
          )}
          {product.isFeatured && (
            <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-xs shadow-md">
              Featured
            </Badge>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={handleAddToWishlist}
          className="absolute top-2 right-2 sm:top-3 sm:right-3 z-10 h-7 w-7 sm:h-8 sm:w-8 rounded-full bg-background/80 backdrop-blur-sm flex items-center justify-center text-muted-foreground hover:text-rose-500 hover:bg-background transition-all shadow-sm"
          title="Add to Wishlist"
        >
          <Heart className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        </button>

        {/* Image */}
        <div className="relative aspect-square w-full overflow-hidden bg-muted">
          {product.images?.[0] ? (
            <img
              src={product.images[0]}
              alt={product.name}
              className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground text-xs">
              No image
            </div>
          )}

          {/* Out of Stock Overlay */}
          {product.stock <= 0 && (
            <div className="absolute inset-0 bg-background/70 backdrop-blur-[2px] flex items-center justify-center">
              <Badge variant="destructive" className="font-semibold text-[10px] sm:text-xs py-0.5 px-2">
                Out of Stock
              </Badge>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="p-3 sm:p-4 space-y-1.5">
          {product.category?.name && (
            <span className="text-[10px] sm:text-[11px] font-medium uppercase tracking-wider text-muted-foreground block truncate">
              {product.category.name}
            </span>
          )}

          <h3 className="font-semibold text-xs sm:text-sm line-clamp-1 group-hover:text-primary transition-colors">
            {product.name}
          </h3>

          {/* Rating */}
          <div className="flex items-center gap-1 text-[11px] sm:text-xs text-muted-foreground">
            <div className="flex items-center text-amber-400">
              <Star className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-current" />
            </div>
            <span className="font-medium text-foreground">
              {product.ratingsAverage ? product.ratingsAverage.toFixed(1) : "New"}
            </span>
            {product.ratingsCount ? (
              <span>({product.ratingsCount})</span>
            ) : null}
          </div>

          {/* Price & Add to Cart */}
          <div className="flex items-center justify-between pt-2 border-t mt-2">
            <div>
              <div className="font-bold text-xs sm:text-base text-foreground">
                {formatCurrency(product.discountPrice || product.price)}
              </div>
              {product.discountPrice && (
                <div className="text-[10px] sm:text-xs text-muted-foreground line-through">
                  {formatCurrency(product.price)}
                </div>
              )}
            </div>

            <Button
              size="sm"
              onClick={handleAddToCart}
              disabled={product.stock <= 0}
              className="rounded-lg sm:rounded-xl h-7 sm:h-9 px-2 sm:px-3 text-xs bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all shadow-none"
            >
              <ShoppingCart className="h-3.5 w-3.5 sm:mr-1" />
              <span className="hidden sm:inline">Add</span>
            </Button>
          </div>
        </div>
      </div>
    </Link>
  );
}
