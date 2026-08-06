"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCartStore } from "@/stores/cart-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ShoppingCart,
  Heart,
  User,
  Search,
  Menu,
  LogOut,
  Package,
  MapPin,
  Sparkles,
  X,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [customer, setCustomer] = useState<{ id: string; name: string; email: string } | null>(null);
  const [categories, setCategories] = useState<{ _id: string; name: string; slug: string }[]>([]);
  const getItemCount = useCartStore((state) => state.getItemCount);
  const setIsLoggedIn = useCartStore((state) => state.setIsLoggedIn);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    fetch("/api/auth/customer/me")
      .then((res) => res.json())
      .then((res) => {
        if (res.success && res.data) {
          setCustomer(res.data);
          setIsLoggedIn(true);
        } else {
          setCustomer(null);
          setIsLoggedIn(false);
        }
      })
      .catch(() => {
        setCustomer(null);
        setIsLoggedIn(false);
      });

    fetch("/api/categories")
      .then((res) => res.json())
      .then((res) => {
        if (res.success && res.data?.categories) {
          setCategories(res.data.categories.slice(0, 8));
        }
      })
      .catch(() => {});
  }, [pathname, setIsLoggedIn]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setShowMobileSearch(false);
      setMobileMenuOpen(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/customer/logout", { method: "POST" });
      setCustomer(null);
      setIsLoggedIn(false);
      toast.success("Logged out successfully");
      router.push("/");
    } catch {
      toast.error("Logout failed");
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      {/* Top Banner Notice */}
      <div className="bg-gradient-to-r from-primary via-purple-600 to-primary px-3 py-1.5 text-center text-[11px] sm:text-xs font-medium text-white">
        <span className="flex items-center justify-center gap-1.5 truncate">
          <Sparkles className="h-3.5 w-3.5 shrink-0" />
          <span>Free Shipping on orders above ₹500! COD Available nationwide.</span>
        </span>
      </div>

      <div className="container mx-auto flex h-14 sm:h-16 items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6">
        {/* Mobile Menu & Logo */}
        <div className="flex items-center gap-1.5 sm:gap-3">
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden h-9 w-9">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[85vw] max-w-xs p-0">
              <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
              <div className="flex flex-col h-full">
                <div className="p-4 border-b">
                  <Link
                    href="/"
                    className="flex items-center gap-2 font-bold text-lg"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <div className="h-8 w-8 rounded-xl bg-primary text-white flex items-center justify-center font-bold">
                      M
                    </div>
                    <span>MyStore</span>
                  </Link>
                </div>

                <div className="p-4 border-b">
                  <form onSubmit={handleSearch} className="relative">
                    <Input
                      placeholder="Search products..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pr-9 h-9 text-sm rounded-full"
                    />
                    <button type="submit" className="absolute right-3 top-2.5 text-muted-foreground">
                      <Search className="h-4 w-4" />
                    </button>
                  </form>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  <div>
                    <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block mb-2">
                      Categories
                    </span>
                    <div className="space-y-1">
                      <Link
                        href="/products"
                        className="flex items-center justify-between py-2 text-sm font-medium hover:text-primary border-b border-muted/50"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <span>All Products</span>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </Link>
                      {categories.map((c) => (
                        <Link
                          key={c._id}
                          href={`/products?category=${c._id}`}
                          className="flex items-center justify-between py-2 text-sm text-muted-foreground hover:text-primary border-b border-muted/30"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          <span>{c.name}</span>
                          <ChevronRight className="h-4 w-4 text-muted-foreground/50" />
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>

                {customer ? (
                  <div className="p-4 border-t bg-muted/30 space-y-2">
                    <div className="text-xs font-semibold text-muted-foreground">Account: {customer.name}</div>
                    <Link
                      href="/account/orders"
                      className="block py-1.5 text-sm font-medium text-foreground hover:text-primary"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      📦 My Orders
                    </Link>
                    <Link
                      href="/account/addresses"
                      className="block py-1.5 text-sm font-medium text-foreground hover:text-primary"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      📍 Saved Addresses
                    </Link>
                    <button
                      onClick={() => {
                        handleLogout();
                        setMobileMenuOpen(false);
                      }}
                      className="block w-full text-left py-1.5 text-sm font-medium text-destructive"
                    >
                      🚪 Logout
                    </button>
                  </div>
                ) : (
                  <div className="p-4 border-t">
                    <Button asChild className="w-full rounded-full bg-gradient-to-r from-primary to-purple-600">
                      <Link href="/account/login" onClick={() => setMobileMenuOpen(false)}>
                        Customer Login
                      </Link>
                    </Button>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>

          <Link href="/" className="flex items-center gap-1.5 sm:gap-2 font-bold text-lg sm:text-2xl">
            <div className="h-7 w-7 sm:h-9 sm:w-9 rounded-xl bg-gradient-to-tr from-primary to-purple-600 text-white flex items-center justify-center font-bold shadow-md shadow-primary/20 text-xs sm:text-base">
              M
            </div>
            <span className="bg-gradient-to-r from-slate-900 via-primary to-purple-600 bg-clip-text text-transparent">
              MyStore
            </span>
          </Link>
        </div>

        {/* Desktop Search */}
        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md relative">
          <Input
            placeholder="Search products, brands and categories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pr-10 pl-4 rounded-full bg-muted/50 border-muted focus:bg-background transition-all text-sm h-10"
          />
          <button
            type="submit"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors"
          >
            <Search className="h-4 w-4" />
          </button>
        </form>

        {/* Action Icons */}
        <div className="flex items-center gap-1 sm:gap-3">
          {/* Mobile Search Toggle Button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowMobileSearch(!showMobileSearch)}
            className="md:hidden h-9 w-9 text-muted-foreground"
          >
            <Search className="h-5 w-5" />
          </Button>

          <Link href="/account/wishlist">
            <Button variant="ghost" size="icon" className="h-9 w-9 sm:h-10 sm:w-10 text-muted-foreground hover:text-foreground">
              <Heart className="h-5 w-5" />
            </Button>
          </Link>

          <Link href="/cart">
            <Button variant="ghost" size="icon" className="relative h-9 w-9 sm:h-10 sm:w-10 text-muted-foreground hover:text-foreground">
              <ShoppingCart className="h-5 w-5" />
              {getItemCount() > 0 && (
                <span className="absolute -top-1 -right-1 h-4 w-4 sm:h-5 sm:w-5 rounded-full bg-primary text-[10px] sm:text-[11px] font-bold text-primary-foreground flex items-center justify-center">
                  {getItemCount()}
                </span>
              )}
            </Button>
          </Link>

          {customer ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-2 px-1.5 sm:px-3 h-9 sm:h-10">
                  <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-xs">
                    {customer.name.substring(0, 2).toUpperCase()}
                  </div>
                  <span className="hidden lg:inline font-medium text-sm max-w-[100px] truncate">
                    {customer.name}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <div className="p-2 border-b">
                  <p className="font-medium text-sm">{customer.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{customer.email}</p>
                </div>
                <DropdownMenuItem asChild>
                  <Link href="/account/orders" className="cursor-pointer">
                    <Package className="mr-2 h-4 w-4" /> My Orders
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/account/addresses" className="cursor-pointer">
                    <MapPin className="mr-2 h-4 w-4" /> Saved Addresses
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/account/profile" className="cursor-pointer">
                    <User className="mr-2 h-4 w-4" /> Profile Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-destructive cursor-pointer">
                  <LogOut className="mr-2 h-4 w-4" /> Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link href="/account/login">
              <Button size="sm" className="rounded-full bg-gradient-to-r from-primary to-purple-600 px-3 sm:px-4 text-xs sm:text-sm h-8 sm:h-9">
                Login
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Expandable Mobile Search Bar */}
      {showMobileSearch && (
        <div className="md:hidden p-3 border-t bg-background">
          <form onSubmit={handleSearch} className="flex gap-2">
            <Input
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 h-9 text-sm rounded-full"
              autoFocus
            />
            <Button type="submit" size="sm" className="rounded-full">
              Search
            </Button>
          </form>
        </div>
      )}

      {/* Desktop Category Bar */}
      <div className="hidden md:block border-t bg-muted/20">
        <div className="container mx-auto flex items-center gap-6 px-4 py-2 text-xs sm:text-sm font-medium overflow-x-auto">
          <Link href="/products" className="hover:text-primary transition-colors font-semibold shrink-0">
            All Products
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat._id}
              href={`/products?category=${cat._id}`}
              className="text-muted-foreground hover:text-primary transition-colors shrink-0"
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      const res = await fetch("/api/subscribers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        toast.success("Subscribed to newsletter!");
        setEmail("");
      } else {
        toast.error("Subscription failed");
      }
    } catch {
      toast.error("Error subscribing");
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="border-t bg-slate-950 text-slate-200">
      <div className="container mx-auto px-4 py-8 sm:py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-8 sm:mb-12">
          {/* Brand info */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 font-bold text-xl text-white">
              <div className="h-8 w-8 rounded-xl bg-gradient-to-tr from-primary to-purple-600 text-white flex items-center justify-center font-bold">
                M
              </div>
              MyStore
            </div>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Your one-stop destination for quality products at unbeatable prices. COD available nationwide.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-white mb-3 text-sm sm:text-base">Quick Links</h4>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-400">
              <li><Link href="/products" className="hover:text-white transition-colors">All Products</Link></li>
              <li><Link href="/cart" className="hover:text-white transition-colors">Shopping Cart</Link></li>
              <li><Link href="/account/orders" className="hover:text-white transition-colors">Order History</Link></li>
              <li><Link href="/account/login" className="hover:text-white transition-colors">Customer Login</Link></li>
            </ul>
          </div>

          {/* Admin Link */}
          <div>
            <h4 className="font-semibold text-white mb-3 text-sm sm:text-base">Admin Area</h4>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-400">
              <li><Link href="/admin/login" className="hover:text-white transition-colors">Admin Login</Link></li>
              <li><Link href="/admin/dashboard" className="hover:text-white transition-colors">Store Dashboard</Link></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="font-semibold text-white mb-3 text-sm sm:text-base">Stay Connected</h4>
            <p className="text-xs sm:text-sm text-slate-400 mb-3">
              Subscribe to get special offers and updates.
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <Input
                type="email"
                placeholder="Your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-slate-900 border-slate-800 text-white text-xs sm:text-sm placeholder:text-slate-500 h-9"
                required
              />
              <Button type="submit" disabled={loading} size="sm" className="bg-primary hover:bg-primary/90 h-9">
                Subscribe
              </Button>
            </form>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-6 text-center text-xs text-slate-500">
          &copy; {new Date().getFullYear()} MyStore E-Commerce Inc. All rights reserved. Cash on Delivery (COD) only.
        </div>
      </div>
    </footer>
  );
}
