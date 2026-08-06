"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ProductCard } from "@/components/storefront/ProductCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Truck,
  ShieldCheck,
  RotateCcw,
  Headphones,
  ArrowRight,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

export default function HomePage() {
  const [banners, setBanners] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);
  const [newArrivals, setNewArrivals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/banners").then((r) => r.json()),
      fetch("/api/categories?active=true").then((r) => r.json()),
      fetch("/api/products?featured=true&limit=8").then((r) => r.json()),
      fetch("/api/products?sort=newest&limit=8").then((r) => r.json()),
    ])
      .then(([bannersData, categoriesData, featuredData, newestData]) => {
        if (bannersData.success) setBanners(bannersData.data.banners);
        if (categoriesData.success) setCategories(categoriesData.data.categories);
        if (featuredData.success) setFeaturedProducts(featuredData.data.products);
        if (newestData.success) setNewArrivals(newestData.data.products);
      })
      .finally(() => setLoading(false));
  }, []);

  // Auto-play banner carousel
  useEffect(() => {
    if (banners.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [banners.length]);

  return (
    <div className="space-y-10 sm:space-y-16 pb-12 sm:pb-16">
      {/* Hero Banner Carousel */}
      <section className="relative overflow-hidden bg-slate-950 text-white min-h-[360px] sm:min-h-[480px] flex items-center">
        {banners.length > 0 ? (
          <div className="w-full relative">
            {banners.map((banner, index) => (
              <div
                key={banner._id}
                className={`transition-opacity duration-700 ease-in-out ${
                  index === currentSlide ? "opacity-100 block" : "opacity-0 hidden"
                }`}
              >
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 items-center py-8 sm:py-12">
                  <div className="space-y-4 sm:space-y-6 z-10 text-center md:text-left">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/20 px-3 py-1 text-[11px] sm:text-xs font-semibold text-primary-foreground border border-primary/30">
                      <Sparkles className="h-3.5 w-3.5" />
                      Special Offer
                    </span>
                    <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">
                      {banner.title || "Upgrade Your Style & Tech"}
                    </h1>
                    <p className="text-slate-300 text-sm sm:text-base md:text-lg max-w-lg mx-auto md:mx-0 leading-relaxed">
                      {banner.subtitle || "Discover exclusive collections with Cash on Delivery and free shipping above ₹500."}
                    </p>
                    <div>
                      <Button
                        asChild
                        size="lg"
                        className="rounded-full bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 text-white shadow-xl shadow-primary/25 px-6 sm:px-8 text-xs sm:text-sm font-semibold h-10 sm:h-12"
                      >
                        <Link href={banner.link || "/products"}>
                          Shop Now <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    </div>
                  </div>

                  {banner.image && (
                    <div className="relative h-48 sm:h-72 md:h-96 w-full rounded-xl sm:rounded-2xl overflow-hidden shadow-2xl">
                      <img
                        src={banner.image}
                        alt={banner.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Carousel controls */}
            {banners.length > 1 && (
              <>
                <button
                  onClick={() => setCurrentSlide((prev) => (prev - 1 + banners.length) % banners.length)}
                  className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 h-8 w-8 sm:h-10 sm:w-10 rounded-full bg-background/20 backdrop-blur-md flex items-center justify-center text-white hover:bg-background/40 transition-all"
                >
                  <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
                </button>
                <button
                  onClick={() => setCurrentSlide((prev) => (prev + 1) % banners.length)}
                  className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 h-8 w-8 sm:h-10 sm:w-10 rounded-full bg-background/20 backdrop-blur-md flex items-center justify-center text-white hover:bg-background/40 transition-all"
                >
                  <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 grid grid-cols-1 md:grid-cols-2 gap-8 items-center text-center md:text-left">
            <div className="space-y-4 sm:space-y-6">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/20 px-3 py-1 text-xs font-semibold text-primary border border-primary/30">
                <Sparkles className="h-3.5 w-3.5" />
                New Arrivals
              </span>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                Discover Amazing Products & Deals
              </h1>
              <p className="text-slate-300 text-sm sm:text-lg">
                Shop top categories with fast Cash on Delivery delivery right to your doorstep.
              </p>
              <Button asChild size="lg" className="rounded-full bg-gradient-to-r from-primary to-purple-600 px-8 font-semibold">
                <Link href="/products">
                  Explore Products <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        )}
      </section>

      {/* Value Propositions */}
      <section className="container mx-auto px-3 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          <div className="flex items-center gap-3 p-3 sm:p-4 rounded-xl sm:rounded-2xl border bg-card/50 backdrop-blur-sm shadow-sm">
            <div className="h-9 w-9 sm:h-12 sm:w-12 rounded-lg sm:rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Truck className="h-4 w-4 sm:h-6 sm:w-6" />
            </div>
            <div>
              <h4 className="font-semibold text-xs sm:text-sm">Free Delivery</h4>
              <p className="text-[10px] sm:text-xs text-muted-foreground">Orders over ₹500</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 sm:p-4 rounded-xl sm:rounded-2xl border bg-card/50 backdrop-blur-sm shadow-sm">
            <div className="h-9 w-9 sm:h-12 sm:w-12 rounded-lg sm:rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center shrink-0">
              <ShieldCheck className="h-4 w-4 sm:h-6 sm:w-6" />
            </div>
            <div>
              <h4 className="font-semibold text-xs sm:text-sm">COD Available</h4>
              <p className="text-[10px] sm:text-xs text-muted-foreground">Pay on delivery</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 sm:p-4 rounded-xl sm:rounded-2xl border bg-card/50 backdrop-blur-sm shadow-sm">
            <div className="h-9 w-9 sm:h-12 sm:w-12 rounded-lg sm:rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
              <RotateCcw className="h-4 w-4 sm:h-6 sm:w-6" />
            </div>
            <div>
              <h4 className="font-semibold text-xs sm:text-sm">Easy Returns</h4>
              <p className="text-[10px] sm:text-xs text-muted-foreground">7-day policy</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 sm:p-4 rounded-xl sm:rounded-2xl border bg-card/50 backdrop-blur-sm shadow-sm">
            <div className="h-9 w-9 sm:h-12 sm:w-12 rounded-lg sm:rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
              <Headphones className="h-4 w-4 sm:h-6 sm:w-6" />
            </div>
            <div>
              <h4 className="font-semibold text-xs sm:text-sm">24/7 Support</h4>
              <p className="text-[10px] sm:text-xs text-muted-foreground">Dedicated team</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Showcase */}
      <section className="container mx-auto px-3 sm:px-6 lg:px-8 space-y-4 sm:space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-3xl font-bold tracking-tight">Shop by Category</h2>
            <p className="text-muted-foreground text-xs sm:text-sm">Explore our collections</p>
          </div>
          <Link href="/products" className="text-xs sm:text-sm font-semibold text-primary hover:underline flex items-center gap-1">
            View All <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 sm:gap-4">
          {loading
            ? [...Array(6)].map((_, i) => <Skeleton key={i} className="h-28 sm:h-32 rounded-xl sm:rounded-2xl" />)
            : categories.map((cat) => (
                <Link
                  key={cat._id}
                  href={`/products?category=${cat._id}`}
                  className="group relative overflow-hidden rounded-xl sm:rounded-2xl border bg-card p-3 sm:p-4 text-center transition-all hover:shadow-lg hover:border-primary/50"
                >
                  <div className="h-12 w-12 sm:h-16 sm:w-16 mx-auto mb-2 sm:mb-3 rounded-full bg-muted overflow-hidden flex items-center justify-center">
                    {cat.image ? (
                      <img src={cat.image} alt={cat.name} className="h-full w-full object-cover group-hover:scale-110 transition-transform" />
                    ) : (
                      <span className="text-base sm:text-xl font-bold text-primary">{cat.name[0]}</span>
                    )}
                  </div>
                  <h3 className="font-semibold text-xs sm:text-sm group-hover:text-primary transition-colors line-clamp-1">
                    {cat.name}
                  </h3>
                </Link>
              ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="container mx-auto px-3 sm:px-6 lg:px-8 space-y-4 sm:space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-3xl font-bold tracking-tight">Featured Products</h2>
            <p className="text-muted-foreground text-xs sm:text-sm">Hand-picked recommendations</p>
          </div>
          <Link href="/products?featured=true" className="text-xs sm:text-sm font-semibold text-primary hover:underline flex items-center gap-1">
            See More <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
          {loading
            ? [...Array(4)].map((_, i) => <Skeleton key={i} className="h-64 sm:h-72 rounded-2xl" />)
            : featuredProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
        </div>
      </section>

      {/* New Arrivals */}
      <section className="container mx-auto px-3 sm:px-6 lg:px-8 space-y-4 sm:space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-3xl font-bold tracking-tight">New Arrivals</h2>
            <p className="text-muted-foreground text-xs sm:text-sm">Freshly added items</p>
          </div>
          <Link href="/products?sort=newest" className="text-xs sm:text-sm font-semibold text-primary hover:underline flex items-center gap-1">
            Explore All <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
          {loading
            ? [...Array(4)].map((_, i) => <Skeleton key={i} className="h-64 sm:h-72 rounded-2xl" />)
            : newArrivals.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
        </div>
      </section>
    </div>
  );
}
