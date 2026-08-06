"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { ProductCard } from "@/components/storefront/ProductCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { Filter, SlidersHorizontal, Star, X } from "lucide-react";

function ProductsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState<any>(null);

  // Filters state
  const categoryParam = searchParams.get("category") || "";
  const searchParam = searchParams.get("search") || "";
  const sortParam = searchParams.get("sort") || "newest";
  const minPriceParam = searchParams.get("minPrice") || "";
  const maxPriceParam = searchParams.get("maxPrice") || "";
  const ratingParam = searchParams.get("rating") || "";
  const pageParam = Number(searchParams.get("page")) || 1;

  const [selectedCategory, setSelectedCategory] = useState(categoryParam);
  const [minPrice, setMinPrice] = useState(minPriceParam);
  const [maxPrice, setMaxPrice] = useState(maxPriceParam);
  const [selectedRating, setSelectedRating] = useState(ratingParam);
  const [sortBy, setSortBy] = useState(sortParam);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  useEffect(() => {
    fetch("/api/categories?active=true")
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setCategories(d.data.categories);
      });
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (categoryParam) params.set("category", categoryParam);
    if (searchParam) params.set("search", searchParam);
    if (sortParam) params.set("sort", sortParam);
    if (minPriceParam) params.set("minPrice", minPriceParam);
    if (maxPriceParam) params.set("maxPrice", maxPriceParam);
    if (ratingParam) params.set("rating", ratingParam);
    params.set("page", String(pageParam));
    params.set("limit", "12");

    fetch(`/api/products?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          setProducts(d.data.products);
          setPagination(d.data.pagination);
        }
      })
      .finally(() => setLoading(false));
  }, [searchParams]);

  const applyFilters = () => {
    const params = new URLSearchParams(searchParams.toString());
    if (selectedCategory) params.set("category", selectedCategory);
    else params.delete("category");

    if (minPrice) params.set("minPrice", minPrice);
    else params.delete("minPrice");

    if (maxPrice) params.set("maxPrice", maxPrice);
    else params.delete("maxPrice");

    if (selectedRating) params.set("rating", selectedRating);
    else params.delete("rating");

    if (sortBy) params.set("sort", sortBy);
    else params.delete("sort");

    params.set("page", "1");
    router.push(`/products?${params.toString()}`);
    setFilterDrawerOpen(false);
  };

  const clearFilters = () => {
    setSelectedCategory("");
    setMinPrice("");
    setMaxPrice("");
    setSelectedRating("");
    setSortBy("newest");
    router.push("/products");
    setFilterDrawerOpen(false);
  };

  const setPage = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(newPage));
    router.push(`/products?${params.toString()}`);
  };

  const FilterSidebarContent = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-lg flex items-center gap-2">
          <Filter className="h-4 w-4" /> Filters
        </h3>
        <Button variant="ghost" size="sm" onClick={clearFilters} className="text-xs text-muted-foreground hover:text-foreground">
          Clear All
        </Button>
      </div>

      {/* Category */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold uppercase text-muted-foreground">Category</Label>
        <div className="space-y-1">
          <button
            onClick={() => setSelectedCategory("")}
            className={`w-full text-left px-2.5 py-1.5 rounded-lg text-sm transition-colors ${
              !selectedCategory ? "bg-primary text-primary-foreground font-medium" : "hover:bg-muted"
            }`}
          >
            All Categories
          </button>
          {categories.map((c) => (
            <button
              key={c._id}
              onClick={() => setSelectedCategory(c._id)}
              className={`w-full text-left px-2.5 py-1.5 rounded-lg text-sm transition-colors ${
                selectedCategory === c._id ? "bg-primary text-primary-foreground font-medium" : "hover:bg-muted text-muted-foreground"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold uppercase text-muted-foreground">Price Range (₹)</Label>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="h-9"
          />
          <span className="text-muted-foreground">-</span>
          <Input
            type="number"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="h-9"
          />
        </div>
      </div>

      {/* Rating Filter */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold uppercase text-muted-foreground">Minimum Rating</Label>
        <div className="space-y-1">
          {[4, 3, 2, 1].map((stars) => (
            <button
              key={stars}
              onClick={() => setSelectedRating(selectedRating === String(stars) ? "" : String(stars))}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-sm transition-colors ${
                selectedRating === String(stars) ? "bg-primary/10 text-primary font-medium" : "hover:bg-muted text-muted-foreground"
              }`}
            >
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`h-3.5 w-3.5 ${i < stars ? "fill-amber-400 text-amber-400" : "text-gray-300"}`} />
                ))}
                <span className="ml-1 text-xs">& Up</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <Button onClick={applyFilters} className="w-full bg-primary">
        Apply Filters
      </Button>
    </div>
  );

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Search Result Banner */}
      {searchParam && (
        <div className="flex items-center justify-between p-4 rounded-2xl bg-primary/5 border border-primary/10">
          <div>
            <h1 className="text-lg font-bold">Search results for &quot;{searchParam}&quot;</h1>
            <p className="text-xs text-muted-foreground">Found {pagination?.total || 0} matching items</p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => router.push("/products")}>
            <X className="h-4 w-4 mr-1" /> Clear Search
          </Button>
        </div>
      )}

      {/* Header controls (Mobile drawer + Sort) */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {/* Mobile Filter Button */}
          <Sheet open={filterDrawerOpen} onOpenChange={setFilterDrawerOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm" className="lg:hidden">
                <SlidersHorizontal className="mr-2 h-4 w-4" /> Filters
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80">
              <SheetTitle className="sr-only">Filter Products</SheetTitle>
              <div className="py-4">
                <FilterSidebarContent />
              </div>
            </SheetContent>
          </Sheet>

          <span className="text-sm text-muted-foreground">
            Showing <span className="font-semibold text-foreground">{products.length}</span> of{" "}
            <span className="font-semibold text-foreground">{pagination?.total || 0}</span> products
          </span>
        </div>

        {/* Sort Select */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground hidden sm:inline">Sort by:</span>
          <Select
            value={sortBy}
            onValueChange={(val) => {
              setSortBy(val);
              const params = new URLSearchParams(searchParams.toString());
              params.set("sort", val);
              params.set("page", "1");
              router.push(`/products?${params.toString()}`);
            }}
          >
            <SelectTrigger className="w-40 sm:w-44 h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest First</SelectItem>
              <SelectItem value="price_asc">Price: Low to High</SelectItem>
              <SelectItem value="price_desc">Price: High to Low</SelectItem>
              <SelectItem value="popular">Popularity</SelectItem>
              <SelectItem value="rating">Highest Rated</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Desktop Filter Sidebar */}
        <aside className="hidden lg:block space-y-6 border rounded-2xl p-6 bg-card h-fit">
          <FilterSidebarContent />
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-3 space-y-8">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-64 sm:h-72 rounded-2xl" />
              ))}
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 space-y-4 border rounded-2xl bg-card">
              <div className="mx-auto h-16 w-16 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
                <Filter className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold">No Products Found</h3>
              <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                Try adjusting your search terms or filter settings to find what you&apos;re looking for.
              </p>
              <Button onClick={clearFilters} variant="outline">
                Clear Filters
              </Button>
            </div>
          )}

          {/* Pagination */}
          {pagination && pagination.pages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <Button
                variant="outline"
                size="sm"
                disabled={pageParam <= 1}
                onClick={() => setPage(pageParam - 1)}
              >
                Previous
              </Button>
              <div className="text-sm font-medium px-3">
                Page {pagination.page} of {pagination.pages}
              </div>
              <Button
                variant="outline"
                size="sm"
                disabled={pageParam >= pagination.pages}
                onClick={() => setPage(pageParam + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="container mx-auto p-8">Loading products...</div>}>
      <ProductsContent />
    </Suspense>
  );
}
