"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { formatCurrency, getDiscountPercentage, formatDate } from "@/lib/utils";
import { useCartStore } from "@/stores/cart-store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ProductCard } from "@/components/storefront/ProductCard";
import { toast } from "sonner";
import {
  Star,
  ShoppingCart,
  Heart,
  Truck,
  ShieldCheck,
  RotateCcw,
  Check,
  Plus,
  Minus,
  MessageSquare,
  Sparkles,
} from "lucide-react";

export default function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");

  // Review form
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const addItem = useCartStore((state) => state.addItem);

  useEffect(() => {
    fetch(`/api/products/${slug}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          setData(d.data);
          // Set default variant if available
          if (d.data.product?.attributes) {
            const sizeAttr = d.data.product.attributes.find((a: any) => a.name.toLowerCase() === "size");
            if (sizeAttr && sizeAttr.values.length > 0) setSelectedSize(sizeAttr.values[0]);

            const colorAttr = d.data.product.attributes.find((a: any) => a.name.toLowerCase() === "color");
            if (colorAttr && colorAttr.values.length > 0) setSelectedColor(colorAttr.values[0]);
          }
        }
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12 flex justify-center items-center min-h-[500px]">
        <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!data?.product) {
    return (
      <div className="container mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-3xl font-bold">Product Not Found</h1>
        <p className="text-muted-foreground">The product you are looking for does not exist or has been removed.</p>
        <Button asChild><Link href="/products">Browse All Products</Link></Button>
      </div>
    );
  }

  const { product, reviews, relatedProducts } = data;
  const discountPercent = getDiscountPercentage(product.price, product.discountPrice || 0);

  const handleAddToCart = () => {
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
      quantity,
      variant: {
        size: selectedSize,
        color: selectedColor,
      },
    });

    toast.success(`Added ${quantity} × ${product.name} to cart!`);
  };

  const handleAddToWishlist = async () => {
    try {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product._id }),
      });
      if (res.ok) {
        toast.success("Added to wishlist!");
      } else {
        toast.error("Please login to save items to wishlist");
      }
    } catch {
      toast.error("Error saving to wishlist");
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;

    setSubmittingReview(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product._id,
          rating: reviewRating,
          comment: reviewComment,
        }),
      });
      const resData = await res.json();
      if (res.ok) {
        toast.success("Review submitted for moderation!");
        setReviewComment("");
      } else {
        toast.error(resData.message || "Failed to submit review");
      }
    } catch {
      toast.error("Error submitting review");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground">Home</Link>
        <span>/</span>
        <Link href="/products" className="hover:text-foreground">Products</Link>
        <span>/</span>
        {product.category && (
          <>
            <Link href={`/products?category=${product.category._id}`} className="hover:text-foreground">
              {product.category.name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-foreground font-medium truncate">{product.name}</span>
      </nav>

      {/* Main Grid: Gallery + Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Gallery */}
        <div className="space-y-4">
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl border bg-muted shadow-sm">
            {product.images?.[selectedImage] ? (
              <img
                src={product.images[selectedImage]}
                alt={product.name}
                className="h-full w-full object-cover object-center"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground">No Image</div>
            )}
            {discountPercent > 0 && (
              <Badge className="absolute top-4 left-4 bg-rose-500 text-white font-bold text-sm px-3 py-1">
                -{discountPercent}% OFF
              </Badge>
            )}
          </div>

          {/* Thumbnails */}
          {product.images?.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {product.images.map((img: string, i: number) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                    selectedImage === i ? "border-primary shadow-md scale-95" : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="space-y-6">
          <div>
            {product.category && (
              <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                {product.category.name}
              </span>
            )}
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground mt-1">
              {product.name}
            </h1>
            <p className="text-xs text-muted-foreground mt-1">SKU: {product.sku}</p>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-2">
            <div className="flex items-center text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`h-4 w-4 ${
                    i < Math.floor(product.ratingsAverage || 0)
                      ? "fill-current"
                      : "text-gray-300"
                  }`}
                />
              ))}
            </div>
            <span className="text-sm font-semibold">{product.ratingsAverage?.toFixed(1) || "New"}</span>
            <span className="text-sm text-muted-foreground">({product.ratingsCount || 0} reviews)</span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3 p-4 rounded-2xl bg-muted/40 border">
            <span className="text-3xl font-extrabold text-foreground">
              {formatCurrency(product.discountPrice || product.price)}
            </span>
            {product.discountPrice && (
              <span className="text-lg text-muted-foreground line-through">
                {formatCurrency(product.price)}
              </span>
            )}
          </div>

          {/* Attributes / Variants selection */}
          {product.attributes?.map((attr: any) => (
            <div key={attr.name} className="space-y-2">
              <Label className="text-xs font-semibold uppercase tracking-wider">
                Select {attr.name}: <span className="text-primary font-bold">{attr.name.toLowerCase() === "size" ? selectedSize : selectedColor}</span>
              </Label>
              <div className="flex flex-wrap gap-2">
                {attr.values.map((val: string) => {
                  const isSelected =
                    attr.name.toLowerCase() === "size" ? selectedSize === val : selectedColor === val;
                  return (
                    <button
                      key={val}
                      onClick={() =>
                        attr.name.toLowerCase() === "size" ? setSelectedSize(val) : setSelectedColor(val)
                      }
                      className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
                        isSelected
                          ? "border-primary bg-primary/10 text-primary shadow-sm font-bold"
                          : "border-border hover:bg-muted text-muted-foreground"
                      }`}
                    >
                      {val}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Stock Status & Quantity */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Availability:</span>
              {product.stock > 0 ? (
                <Badge variant="success" className="font-semibold">
                  In Stock ({product.stock} units available)
                </Badge>
              ) : (
                <Badge variant="destructive">Out of Stock</Badge>
              )}
            </div>

            {product.stock > 0 && (
              <div className="flex items-center gap-4">
                <Label className="text-xs font-semibold uppercase text-muted-foreground">Quantity:</Label>
                <div className="flex items-center border rounded-xl bg-card overflow-hidden">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2 hover:bg-muted text-muted-foreground transition-colors"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-12 text-center font-bold text-sm">{quantity}</span>
                  <button
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    className="p-2 hover:bg-muted text-muted-foreground transition-colors"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-2 sm:pt-4">
            <Button
              size="lg"
              onClick={handleAddToCart}
              disabled={product.stock <= 0}
              className="flex-1 rounded-xl sm:rounded-2xl bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 text-white font-bold h-11 sm:h-12 text-sm sm:text-base shadow-lg shadow-primary/25"
            >
              <ShoppingCart className="mr-2 h-4 w-4 sm:h-5 sm:w-5" /> Add to Cart
            </Button>

            <Button
              variant="outline"
              size="lg"
              onClick={handleAddToWishlist}
              className="rounded-xl sm:rounded-2xl h-11 sm:h-12 px-5 hover:text-rose-500 hover:border-rose-500"
            >
              <Heart className="h-5 w-5 mr-2 sm:mr-0" />
              <span className="sm:hidden text-sm">Save to Wishlist</span>
            </Button>
          </div>

          {/* Value Highlights */}
          <div className="grid grid-cols-3 gap-3 pt-6 border-t text-center text-xs text-muted-foreground">
            <div className="flex flex-col items-center gap-1.5 p-2 rounded-xl bg-muted/30">
              <Truck className="h-4 w-4 text-primary" />
              <span>Free Delivery Above ₹500</span>
            </div>
            <div className="flex flex-col items-center gap-1.5 p-2 rounded-xl bg-muted/30">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>COD Available</span>
            </div>
            <div className="flex flex-col items-center gap-1.5 p-2 rounded-xl bg-muted/30">
              <RotateCcw className="h-4 w-4 text-purple-600" />
              <span>7 Days Return</span>
            </div>
          </div>
        </div>
      </div>

      {/* Product Information & Reviews Tabs */}
      <div className="pt-8 border-t">
        <Tabs defaultValue="description" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 max-w-md">
            <TabsTrigger value="description">Description</TabsTrigger>
            <TabsTrigger value="reviews">Customer Reviews ({reviews?.length || 0})</TabsTrigger>
          </TabsList>

          <TabsContent value="description" className="space-y-4">
            <Card>
              <CardContent className="p-6 text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {product.description || "No detailed description available for this product."}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reviews" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Review Form */}
              <Card className="md:col-span-1">
                <CardHeader>
                  <CardTitle className="text-lg">Write a Review</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleReviewSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label>Rating</Label>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setReviewRating(star)}
                            className="p-1 text-amber-400 hover:scale-110 transition-transform"
                          >
                            <Star
                              className={`h-6 w-6 ${
                                star <= reviewRating ? "fill-current" : "text-gray-300"
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Your Review</Label>
                      <Textarea
                        placeholder="What did you like or dislike about this product?"
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        rows={4}
                        required
                      />
                    </div>

                    <Button type="submit" disabled={submittingReview} className="w-full bg-primary">
                      {submittingReview ? "Submitting..." : "Submit Review"}
                    </Button>
                    <p className="text-[11px] text-muted-foreground text-center">
                      Note: Only customers with delivered orders can submit verified reviews.
                    </p>
                  </form>
                </CardContent>
              </Card>

              {/* Reviews List */}
              <div className="md:col-span-2 space-y-4">
                {reviews?.length > 0 ? (
                  reviews.map((rev: any) => (
                    <Card key={rev._id}>
                      <CardContent className="p-4 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="h-8 w-8 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-xs">
                              {rev.customer?.name?.[0] || "C"}
                            </div>
                            <div>
                              <span className="font-semibold text-sm">{rev.customer?.name}</span>
                              <span className="text-xs text-muted-foreground block">{formatDate(rev.createdAt)}</span>
                            </div>
                          </div>

                          <div className="flex items-center text-amber-400">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`h-3.5 w-3.5 ${
                                  i < rev.rating ? "fill-current" : "text-gray-300"
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-sm text-slate-700 dark:text-slate-300 pl-10">
                          {rev.comment}
                        </p>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <Card>
                    <CardContent className="p-8 text-center text-muted-foreground space-y-2">
                      <MessageSquare className="h-8 w-8 mx-auto text-muted-foreground/50" />
                      <p>No reviews yet for this product. Be the first to write one!</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Related Products */}
      {relatedProducts?.length > 0 && (
        <section className="pt-8 border-t space-y-6">
          <h2 className="text-2xl font-bold tracking-tight">Related Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {relatedProducts.map((p: any) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
